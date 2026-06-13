import os
import asyncio
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, status, Request
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func

from backend.app.core.database import get_db
from backend.app.core.config import settings
from backend.app.api.v1.auth import get_current_admin
from backend.app.models.models import User, AuditLog, Analysis, Dataset
from backend.app.schemas.schemas import ApiResponse, UserResponse, AuditLogResponse

router = APIRouter()

# Retrain runner writing to a shared log file
def retrain_models_task(log_file_path: str):
    # Ensure directory exists
    os.makedirs(os.path.dirname(log_file_path), exist_ok=True)
    
    # Overwrite the log file for this run
    with open(log_file_path, "w") as f:
        f.write("--- Starting Model Retraining Session ---\n")
        f.flush()
        
    def write_to_log(msg: str):
        with open(log_file_path, "a") as f:
            f.write(f"[{func.now() if hasattr(func, 'now') else 'INFO'}] {msg}\n")
            f.flush()
            
    try:
        from backend.ml.train import train_and_save_all_models
        train_and_save_all_models(log_callback=write_to_log)
    except Exception as e:
        with open(log_file_path, "a") as f:
            f.write(f"ERROR: Model training crashed: {str(e)}\n")
            f.flush()

@router.get("/users", response_model=ApiResponse)
async def list_users(
    db: AsyncSession = Depends(get_db),
    admin_user: User = Depends(get_current_admin)
):
    query = select(User).order_by(User.created_at.desc())
    result = await db.execute(query)
    users = result.scalars().all()
    
    res_list = [UserResponse.from_orm(u) for u in users]
    return ApiResponse(
        success=True,
        data=res_list,
        message="Users list fetched"
    )

@router.put("/users/{id}/role", response_model=ApiResponse)
async def update_user_role(
    id: int,
    payload: dict,
    db: AsyncSession = Depends(get_db),
    admin_user: User = Depends(get_current_admin)
):
    new_role = payload.get("role")
    if new_role not in ["admin", "user"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid role type"
        )
        
    result = await db.execute(select(User).filter(User.id == id))
    user = result.scalars().first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
        
    # Prevent self demotion
    if user.id == admin_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Self-demotion is not allowed"
        )
        
    user.role = new_role
    
    audit = AuditLog(
        user_id=admin_user.id,
        action=f"Updated user ID {user.id} role to {new_role}"
    )
    db.add(audit)
    await db.commit()
    
    return ApiResponse(
        success=True,
        data=UserResponse.from_orm(user),
        message=f"User role updated to {new_role}"
    )

@router.post("/models/retrain", response_model=ApiResponse)
async def trigger_retrain(
    background_tasks: BackgroundTasks,
    admin_user: User = Depends(get_current_admin)
):
    log_file = os.path.join(settings.MODEL_DIR, "training.log")
    
    # Run retraining in background thread
    background_tasks.add_task(retrain_models_task, log_file)
    
    return ApiResponse(
        success=True,
        message="Model retraining triggered. Subscribe to /admin/logs for live streaming logs."
    )

@router.get("/logs")
async def get_logs_stream(
    admin_user: User = Depends(get_current_admin)
):
    """Server-Sent Events (SSE) log streamer tailing training.log."""
    log_file_path = os.path.join(settings.MODEL_DIR, "training.log")
    
    async def log_tail_generator():
        # Ensure log file exists
        if not os.path.exists(log_file_path):
            with open(log_file_path, "w") as f:
                f.write("System Log Online. Awaiting retraining commands...\n")
                
        # Open file and tail
        with open(log_file_path, "r") as f:
            # Send current content
            for line in f:
                yield f"data: {line.strip()}\n\n"
                await asyncio.sleep(0.01) # Yield to event loop
                
            # Tail new content
            while True:
                line = f.readline()
                if not line:
                    await asyncio.sleep(0.4) # Polling interval
                    continue
                yield f"data: {line.strip()}\n\n"
                
    return StreamingResponse(
        log_tail_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no" # Disable buffering in Nginx proxies
        }
    )

@router.get("/audit-logs", response_model=ApiResponse)
async def get_audit_logs(
    db: AsyncSession = Depends(get_db),
    admin_user: User = Depends(get_current_admin)
):
    # Retrieve audit records with user info
    query = (
        select(AuditLog, User.name)
        .outerjoin(User, AuditLog.user_id == User.id)
        .order_by(AuditLog.created_at.desc())
        .limit(100)
    )
    result = await db.execute(query)
    rows = result.all()
    
    logs = []
    for audit_record, user_name in rows:
        logs.append(
            AuditLogResponse(
                id=audit_record.id,
                action=audit_record.action,
                ip_address=audit_record.ip_address,
                user_agent=audit_record.user_agent,
                created_at=audit_record.created_at,
                user_name=user_name or "System/Guest"
            )
        )
        
    return ApiResponse(
        success=True,
        data=logs,
        message="Audit logs fetched successfully"
    )
