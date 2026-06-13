import json
from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Dict, Any, List

from backend.app.core.database import get_db
from backend.app.api.v1.auth import get_current_user
from backend.app.models.models import User, Analysis
from backend.app.schemas.schemas import ApiResponse, EmotionDistribution

router = APIRouter()

@router.get("/sentiment-distribution", response_model=ApiResponse)
async def get_sentiment_distribution(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = (
        select(Analysis.sentiment, func.count(Analysis.id).label("count"))
        .filter(Analysis.user_id == current_user.id)
        .group_by(Analysis.sentiment)
    )
    result = await db.execute(query)
    rows = result.all()
    
    distribution = {"positive": 0, "negative": 0, "neutral": 0}
    total = 0
    for row in rows:
        sentiment = row.sentiment
        count = row.count
        if sentiment in distribution:
            distribution[sentiment] = count
            total += count
            
    # Add percentages
    data = []
    for sentiment, count in distribution.items():
        percentage = round((count / total) * 100, 2) if total > 0 else 0.0
        data.append({
            "sentiment": sentiment,
            "count": count,
            "percentage": percentage
        })
        
    return ApiResponse(
        success=True,
        data=data,
        message="Sentiment distribution retrieved"
    )

@router.get("/word-frequency", response_model=ApiResponse)
async def get_word_frequency(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Aggregates keywords grouped by sentiment: positive, negative, neutral."""
    query = select(Analysis.sentiment, Analysis.keywords).filter(Analysis.user_id == current_user.id).order_by(Analysis.created_at.desc()).limit(300)
    result = await db.execute(query)
    rows = result.all()
    
    clouds: Dict[str, Dict[str, int]] = {
        "positive": {},
        "negative": {},
        "neutral": {}
    }
    
    for row in rows:
        sentiment = row.sentiment
        kw_dict = row.keywords
        if sentiment not in clouds:
            continue
            
        if isinstance(kw_dict, str):
            try:
                kw_dict = json.loads(kw_dict)
            except Exception:
                continue
                
        if isinstance(kw_dict, dict):
            for word, weight in kw_dict.items():
                if len(word) > 2:
                    clouds[sentiment][word] = clouds[sentiment].get(word, 0) + int(weight * 10 or 1)
                    
    # Format to lists sorted by frequency
    formatted_clouds = {}
    for sentiment, word_map in clouds.items():
        sorted_list = sorted(word_map.items(), key=lambda x: x[1], reverse=True)[:30]
        formatted_clouds[sentiment] = [
            {"text": word, "value": count} for word, count in sorted_list
        ]
        
    return ApiResponse(
        success=True,
        data=formatted_clouds,
        message="Sentiment word frequencies loaded"
    )

@router.get("/emotions", response_model=ApiResponse)
async def get_emotions_breakdown(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = (
        select(Analysis.emotion, func.count(Analysis.id).label("count"))
        .filter(Analysis.user_id == current_user.id)
        .group_by(Analysis.emotion)
    )
    result = await db.execute(query)
    rows = result.all()
    
    emotions_data = []
    total = 0
    
    for row in rows:
        total += row.count
        
    for row in rows:
        percentage = round((row.count / total) * 100, 2) if total > 0 else 0.0
        emotions_data.append(
            EmotionDistribution(
                emotion=row.emotion,
                count=row.count,
                percentage=percentage
            )
        )
        
    # Ensure default emotions exist if empty
    if not emotions_data:
        default_emotions = ["joy", "sadness", "anger", "fear", "trust", "surprise", "neutral"]
        emotions_data = [
            EmotionDistribution(emotion=e, count=0, percentage=0.0) for e in default_emotions
        ]
        
    return ApiResponse(
        success=True,
        data=emotions_data,
        message="Emotions breakdown loaded"
    )
