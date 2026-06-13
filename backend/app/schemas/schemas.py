from pydantic import BaseModel, EmailStr, Field
from typing import Optional, Any, Dict, List
from datetime import datetime

# ----------------- Base Response Envelope -----------------
class ApiResponse(BaseModel):
    success: bool
    data: Optional[Any] = None
    message: Optional[str] = None
    meta: Optional[Dict[str, Any]] = None

# ----------------- Auth Schemas -----------------
class UserRegister(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6)

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str
    avatar_url: Optional[str] = None
    created_at: datetime
    last_login: Optional[datetime] = None

    class Config:
        from_attributes = True

# ----------------- Analysis Schemas -----------------
class SingleAnalysisRequest(BaseModel):
    text: str = Field(..., min_length=1)
    model: str = Field("logistic_regression", description="logistic_regression, naive_bayes, svm, random_forest, transformer")

class SingleAnalysisResponse(BaseModel):
    id: Optional[int] = None
    input_text: str
    model_used: str
    sentiment: str
    confidence: float
    polarity: float
    subjectivity: float
    emotion: str
    keywords: Dict[str, float]
    processing_ms: int
    created_at: datetime

    class Config:
        from_attributes = True

class HistoryResponse(BaseModel):
    analyses: List[SingleAnalysisResponse]

# ----------------- Dashboard & Analytics Schemas -----------------
class DashboardStats(BaseModel):
    total_analyses: int
    positive_count: int
    negative_count: int
    neutral_count: int
    avg_confidence: float
    avg_polarity: float
    active_dataset_count: int
    active_model: str

class SentimentTrend(BaseModel):
    date: str
    positive: int
    negative: int
    neutral: int
    avg_polarity: float

class KeywordCloudItem(BaseModel):
    text: str
    value: int

class EmotionDistribution(BaseModel):
    emotion: str
    count: int
    percentage: float

# ----------------- Dataset & Reports -----------------
class DatasetResponse(BaseModel):
    id: int
    file_name: str
    original_name: str
    row_count: int
    upload_date: datetime
    status: str
    uploaded_by: int

    class Config:
        from_attributes = True

class ReportResponse(BaseModel):
    id: int
    report_type: str
    report_name: str
    file_path: str
    generated_at: datetime

    class Config:
        from_attributes = True

# ----------------- Admin Schemas -----------------
class UserRoleUpdate(BaseModel):
    role: str = Field(..., pattern="^(admin|user)$")

class AuditLogResponse(BaseModel):
    id: int
    action: str
    ip_address: Optional[str] = None
    user_agent: Optional[str] = None
    created_at: datetime
    user_name: Optional[str] = None

    class Config:
        from_attributes = True
