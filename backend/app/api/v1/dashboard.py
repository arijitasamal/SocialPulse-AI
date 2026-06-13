from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Dict, Any

from backend.app.core.database import get_db
from backend.app.api.v1.auth import get_current_user
from backend.app.models.models import User, Analysis, Dataset
from backend.app.schemas.schemas import ApiResponse, DashboardStats, SentimentTrend, KeywordCloudItem

router = APIRouter()

@router.get("/stats", response_model=ApiResponse)
async def get_dashboard_stats(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # 1. Total Analyses
    result_total = await db.execute(
        select(func.count(Analysis.id)).filter(Analysis.user_id == current_user.id)
    )
    total_analyses = result_total.scalar() or 0
    
    # 2. Sentiments Count
    result_pos = await db.execute(
        select(func.count(Analysis.id)).filter(Analysis.user_id == current_user.id, Analysis.sentiment == "positive")
    )
    pos_count = result_pos.scalar() or 0
    
    result_neg = await db.execute(
        select(func.count(Analysis.id)).filter(Analysis.user_id == current_user.id, Analysis.sentiment == "negative")
    )
    neg_count = result_neg.scalar() or 0
    
    result_neu = await db.execute(
        select(func.count(Analysis.id)).filter(Analysis.user_id == current_user.id, Analysis.sentiment == "neutral")
    )
    neu_count = result_neu.scalar() or 0
    
    # 3. Averages
    result_avg = await db.execute(
        select(func.avg(Analysis.confidence), func.avg(Analysis.polarity)).filter(Analysis.user_id == current_user.id)
    )
    avg_conf_raw, avg_pol_raw = result_avg.first() or (0.0, 0.0)
    avg_confidence = float(avg_conf_raw) if avg_conf_raw is not None else 0.0
    avg_polarity = float(avg_pol_raw) if avg_pol_raw is not None else 0.0
    
    # 4. Datasets count
    result_datasets = await db.execute(
        select(func.count(Dataset.id)).filter(Dataset.uploaded_by == current_user.id)
    )
    dataset_count = result_datasets.scalar() or 0
    
    stats_data = DashboardStats(
        total_analyses=total_analyses,
        positive_count=pos_count,
        negative_count=neg_count,
        neutral_count=neu_count,
        avg_confidence=round(avg_confidence, 4),
        avg_polarity=round(avg_polarity, 4),
        active_dataset_count=dataset_count,
        active_model="logistic_regression" # default model
    )
    
    return ApiResponse(
        success=True,
        data=stats_data,
        message="Dashboard stats loaded"
    )

@router.get("/trends", response_model=ApiResponse)
async def get_dashboard_trends(
    period: str = Query("30d", pattern="^(7d|30d|90d)$"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    days = 7 if period == "7d" else (30 if period == "30d" else 90)
    start_date = datetime.utcnow() - timedelta(days=days)
    
    # Query aggregated count and polarity grouped by date
    # func.date is dialect-neutral (SQLite/MySQL)
    query = (
        select(
            func.date(Analysis.created_at).label("date_group"),
            Analysis.sentiment,
            func.count(Analysis.id).label("count"),
            func.avg(Analysis.polarity).label("avg_polarity")
        )
        .filter(Analysis.user_id == current_user.id, Analysis.created_at >= start_date)
        .group_by("date_group", Analysis.sentiment)
        .order_by("date_group")
    )
    
    result = await db.execute(query)
    rows = result.all()
    
    # Build timeline structure
    trends_map: Dict[str, Dict[str, Any]] = {}
    
    # Fill in all days first to prevent missing gaps in charts
    for i in range(days):
        day_str = (start_date + timedelta(days=i+1)).strftime("%Y-%m-%d")
        trends_map[day_str] = {
            "date": day_str,
            "positive": 0,
            "negative": 0,
            "neutral": 0,
            "total_polarity": 0.0,
            "polarity_count": 0
        }
        
    for row in rows:
        date_str = str(row.date_group)
        if date_str not in trends_map:
            trends_map[date_str] = {
                "date": date_str,
                "positive": 0,
                "negative": 0,
                "neutral": 0,
                "total_polarity": 0.0,
                "polarity_count": 0
            }
            
        sentiment = row.sentiment
        count = row.count
        avg_polarity = row.avg_polarity or 0.0
        
        if sentiment in ["positive", "negative", "neutral"]:
            trends_map[date_str][sentiment] = count
            
        trends_map[date_str]["total_polarity"] += (avg_polarity * count)
        trends_map[date_str]["polarity_count"] += count
        
    # Format to list response
    trends_list = []
    for item in trends_map.values():
        total_count = item["positive"] + item["negative"] + item["neutral"]
        avg_polarity = item["total_polarity"] / total_count if total_count > 0 else 0.0
        
        trends_list.append(
            SentimentTrend(
                date=item["date"],
                positive=item["positive"],
                negative=item["negative"],
                neutral=item["neutral"],
                avg_polarity=round(avg_polarity, 4)
            )
        )
        
    return ApiResponse(
        success=True,
        data=trends_list,
        message=f"Sentiment trends for last {period} loaded"
    )

@router.get("/keywords", response_model=ApiResponse)
async def get_dashboard_keywords(
    limit: int = 40,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Fetch all analyses to compute aggregated keyword cloud
    # To be performant, we limit the scanning range to the latest 500 analyses
    query = select(Analysis.keywords).filter(Analysis.user_id == current_user.id).order_by(Analysis.created_at.desc()).limit(500)
    result = await db.execute(query)
    rows = result.scalars().all()
    
    keyword_freq: Dict[str, int] = {}
    for kw_dict in rows:
        if isinstance(kw_dict, str):
            try:
                kw_dict = json.loads(kw_dict)
            except Exception:
                continue
        if isinstance(kw_dict, dict):
            for kw, weight in kw_dict.items():
                # Accumulate integer frequency occurrences
                keyword_freq[kw] = keyword_freq.get(kw, 0) + int(weight * 10 or 1)
                
    sorted_kws = sorted(keyword_freq.items(), key=lambda x: x[1], reverse=True)[:limit]
    
    data_list = [KeywordCloudItem(text=word, value=count) for word, count in sorted_kws]
    
    return ApiResponse(
        success=True,
        data=data_list,
        message="Aggregated keywords loaded"
    )
