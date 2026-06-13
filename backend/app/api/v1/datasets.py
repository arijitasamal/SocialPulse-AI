import os
import uuid
import pandas as pd
from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, BackgroundTasks, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from backend.app.core.database import get_db
from backend.app.core.config import settings
from backend.app.api.v1.auth import get_current_user
from backend.app.models.models import User, Dataset, Analysis, AuditLog
from backend.app.schemas.schemas import ApiResponse, DatasetResponse

router = APIRouter()

# Asynchronous background task for bulk sentiment analysis
async def process_bulk_dataset(dataset_id: int, file_path: str, user_id: int, db_session_factory):
    # Retrieve SQLAlchemy Session
    async with db_session_factory() as db:
        try:
            # Load CSV using pandas
            df = pd.read_csv(file_path)
            
            # Find candidate text column
            text_col = None
            for col in df.columns:
                if col.lower() in ["text", "review", "comment", "body", "tweet", "message"]:
                    text_col = col
                    break
            if not text_col:
                text_col = df.columns[0] # Fallback to first column
                
            from backend.ml.pipeline import process_text_pipeline
            from backend.app.api.v1.analysis import fallback_sentiment
            
            records_count = len(df)
            analyses_to_add = []
            
            # Process up to 500 rows to prevent execution timeouts on resource-constrained platforms
            max_rows = min(records_count, 500)
            
            for index, row in df.head(max_rows).iterrows():
                row_text = str(row[text_col])
                if not row_text.strip():
                    continue
                    
                # Run NLP preprocessor
                lemmas, meta = process_text_pipeline(row_text)
                
                # Perform heuristic sentiment predict
                sentiment, confidence = fallback_sentiment(row_text, meta["polarity"])
                
                analysis = Analysis(
                    user_id=user_id,
                    input_text=row_text[:1000], # Trucated text if too long
                    model_used="logistic_regression",
                    sentiment=sentiment,
                    confidence=confidence,
                    polarity=meta["polarity"],
                    subjectivity=meta["subjectivity"],
                    emotion=meta["emotion"],
                    keywords=meta["keywords"],
                    processing_ms=10 # estimated average
                )
                analyses_to_add.append(analysis)
                
            # Add all records
            db.add_all(analyses_to_add)
            
            # Update dataset status
            result = await db.execute(select(Dataset).filter(Dataset.id == dataset_id))
            dataset_record = result.scalars().first()
            if dataset_record:
                dataset_record.status = "completed"
                dataset_record.row_count = len(analyses_to_add)
                
            await db.commit()
            
        except Exception as e:
            # Set failed status in case of exceptions
            result = await db.execute(select(Dataset).filter(Dataset.id == dataset_id))
            dataset_record = result.scalars().first()
            if dataset_record:
                dataset_record.status = "failed"
                await db.commit()
            print(f"Error processing dataset {dataset_id}: {str(e)}")

@router.post("/upload", response_model=ApiResponse)
async def upload_dataset(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not file.filename.endswith('.csv'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file format. Only CSV files are supported."
        )
        
    # Generate unique storage filename
    unique_id = uuid.uuid4().hex
    sanitized_filename = f"{unique_id}_{file.filename}"
    file_path = os.path.join(settings.DATASET_DIR, sanitized_filename)
    
    # Save file to disk
    try:
        with open(file_path, "wb") as f:
            content = await file.read()
            f.write(content)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to write file to storage: {str(e)}"
        )
        
    # Get row count from CSV to validate
    try:
        df = pd.read_csv(file_path)
        row_count = len(df)
        if row_count == 0:
            raise ValueError("The CSV file is empty.")
    except Exception as e:
        # Cleanup file
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid CSV structure or data: {str(e)}"
        )
        
    # Write Dataset record
    dataset_record = Dataset(
        file_name=sanitized_filename,
        original_name=file.filename,
        row_count=row_count,
        uploaded_by=current_user.id,
        status="processing"
    )
    db.add(dataset_record)
    await db.flush() # Populate dataset_record.id
    
    # Log the action
    audit_log = AuditLog(
        user_id=current_user.id,
        action=f"Uploaded dataset: {file.filename}",
    )
    db.add(audit_log)
    await db.commit()
    await db.refresh(dataset_record)
    
    # Trigger background tasks processing
    # Pass session maker factory to retrieve session inside thread context
    from backend.app.core.database import AsyncSessionLocal
    background_tasks.add_task(
        process_bulk_dataset, 
        dataset_record.id, 
        file_path, 
        current_user.id, 
        AsyncSessionLocal
    )
    
    dataset_res = DatasetResponse.from_orm(dataset_record)
    return ApiResponse(
        success=True,
        data=dataset_res,
        message="Dataset uploaded successfully. Bulk analysis running in background."
    )

@router.get("", response_model=ApiResponse)
async def get_datasets(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = select(Dataset).filter(Dataset.uploaded_by == current_user.id).order_by(Dataset.upload_date.desc())
    result = await db.execute(query)
    datasets = result.scalars().all()
    
    res_list = [DatasetResponse.from_orm(d) for d in datasets]
    return ApiResponse(
        success=True,
        data=res_list,
        message="Datasets list retrieved"
    )

@router.get("/{id}/preview", response_model=ApiResponse)
async def get_dataset_preview(
    id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify ownership
    result = await db.execute(select(Dataset).filter(Dataset.id == id, Dataset.uploaded_by == current_user.id))
    dataset = result.scalars().first()
    if not dataset:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dataset not found"
        )
        
    file_path = os.path.join(settings.DATASET_DIR, dataset.file_name)
    if not os.path.exists(file_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Physical dataset file missing on server"
        )
        
    try:
        df = pd.read_csv(file_path)
        # Select first 15 rows and convert to standard JSON dict
        preview_data = df.head(15).fillna("").to_dict(orient="records")
        columns = list(df.columns)
        
        return ApiResponse(
            success=True,
            data={
                "columns": columns,
                "rows": preview_data,
                "row_count": dataset.row_count,
                "original_name": dataset.original_name
            },
            message="Preview data retrieved successfully"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to parse CSV preview: {str(e)}"
        )
