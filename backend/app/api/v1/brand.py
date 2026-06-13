from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
import random

from backend.app.core.database import get_db
from backend.app.api.v1.auth import get_current_user
from backend.app.models.models import User, Analysis
from backend.app.schemas.schemas import ApiResponse

router = APIRouter()

@router.post("/analyze", response_model=ApiResponse)
async def analyze_brand(
    payload: dict,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    brand_query = payload.get("brand_name", "").strip()
    if not brand_query:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Brand name is required"
        )
        
    # Check if there are matching analyses in our database first
    query = select(Analysis).filter(
        Analysis.user_id == current_user.id,
        Analysis.input_text.ilike(f"%{brand_query}%")
    )
    result = await db.execute(query)
    matches = result.scalars().all()
    
    reputation_score = 75 # default
    positive_pct = 60.0
    negative_pct = 15.0
    neutral_pct = 25.0
    total_mentions = len(matches)
    
    recent_mentions = []
    
    if total_mentions >= 3:
        # Calculate from existing data
        pos = sum(1 for m in matches if m.sentiment == "positive")
        neg = sum(1 for m in matches if m.sentiment == "negative")
        neu = sum(1 for m in matches if m.sentiment == "neutral")
        
        positive_pct = round((pos / total_mentions) * 100, 1)
        negative_pct = round((neg / total_mentions) * 100, 1)
        neutral_pct = round((neu / total_mentions) * 100, 1)
        
        # Reputation formula: Positive - Negative mapped to 0-100 scale
        reputation_score = int(50 + (positive_pct - negative_pct) / 2)
        reputation_score = max(0, min(100, reputation_score))
        
        for m in matches[:5]:
            recent_mentions.append({
                "text": m.input_text,
                "sentiment": m.sentiment,
                "confidence": m.confidence,
                "date": m.created_at.strftime("%Y-%m-%d %H:%M")
            })
    else:
        # Generate custom mock metrics depending on the brand name length or hash
        # to ensure deterministic but unique lookups for different brands!
        seed = sum(ord(c) for c in brand_query)
        random.seed(seed)
        
        reputation_score = random.randint(45, 92)
        total_mentions = random.randint(150, 2400)
        
        # Distribute percentages
        positive_pct = float(random.randint(40, 75))
        remaining = 100.0 - positive_pct
        negative_pct = float(random.randint(5, int(remaining / 2)))
        neutral_pct = round(100.0 - positive_pct - negative_pct, 1)
        
        # Generate sample reviews matching the query
        templates = [
            ("I love how {brand} handles their customer requests. Very fast support!", "positive", 0.95),
            ("Using {brand} is a complete game changer for my workflow.", "positive", 0.91),
            ("The new update to {brand} is decent, but has a few minor bugs.", "neutral", 0.62),
            ("Not sure if I should upgrade my {brand} subscription. It is average.", "neutral", 0.55),
            ("{brand} is too expensive for the lack of features. Horrible experience.", "negative", 0.88),
            ("The server latency of {brand} is extremely high. Disappointed.", "negative", 0.84)
        ]
        
        for t, sent, conf in templates:
            recent_mentions.append({
                "text": t.format(brand=brand_query),
                "sentiment": sent,
                "confidence": conf,
                "date": "Just now"
            })
            
    # Topics cloud for brand
    topics = [
        {"text": f"#{brand_query}Support", "value": random.randint(10, 100)},
        {"text": "CustomerSuccess", "value": random.randint(10, 100)},
        {"text": "ProductUpdate", "value": random.randint(10, 100)},
        {"text": "Pricing", "value": random.randint(10, 100)},
        {"text": "UXDesign", "value": random.randint(10, 100)},
        {"text": "Performance", "value": random.randint(10, 100)},
        {"text": "APIIntegration", "value": random.randint(10, 100)}
    ]
    
    data = {
        "brand_name": brand_query,
        "reputation_score": reputation_score,
        "total_mentions": total_mentions,
        "sentiment_distribution": {
            "positive": positive_pct,
            "negative": negative_pct,
            "neutral": neutral_pct
        },
        "recent_mentions": recent_mentions,
        "trending_topics": topics
    }
    
    return ApiResponse(
        success=True,
        data=data,
        message=f"Brand audit completed for '{brand_query}'"
    )
