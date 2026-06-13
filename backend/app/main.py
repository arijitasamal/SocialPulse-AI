import uvicorn
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException

from backend.app.core.config import settings
from backend.app.core.database import init_db
from backend.app.api.v1 import auth, analysis, dashboard, datasets, analytics, brand, reports, admin

# Initialize App
app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Social Sentiment Intelligence Platform - Turn conversations into clarity.",
    version="1.0.0"
)

# CORS Middlewares Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database startup auto-initialization
@app.on_event("startup")
async def startup_event():
    await init_db()

# Custom Exception Handlers for Envelope responses
@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "data": None,
            "message": str(exc.detail),
            "meta": None
        }
    )

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=422,
        content={
            "success": False,
            "data": None,
            "message": "Validation error",
            "meta": {"errors": exc.errors()}
        }
    )

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "data": None,
            "message": f"An unexpected error occurred: {str(exc)}",
            "meta": None
        }
    )

# Include Routers
app.include_router(auth.router, prefix=f"{settings.API_V1_STR}/auth", tags=["Authentication"])
app.include_router(analysis.router, prefix=f"{settings.API_V1_STR}/analysis", tags=["Sentiment Analysis"])
app.include_router(dashboard.router, prefix=f"{settings.API_V1_STR}/dashboard", tags=["Dashboard"])
app.include_router(datasets.router, prefix=f"{settings.API_V1_STR}/datasets", tags=["Dataset Management"])
app.include_router(analytics.router, prefix=f"{settings.API_V1_STR}/analytics", tags=["Analytics tab"])
app.include_router(brand.router, prefix=f"{settings.API_V1_STR}/brand", tags=["Brand Monitoring"])
app.include_router(reports.router, prefix=f"{settings.API_V1_STR}/reports", tags=["Reports archive"])
app.include_router(admin.router, prefix=f"{settings.API_V1_STR}/admin", tags=["Admin operations"])

@app.get("/")
async def root():
    return {
        "app": settings.PROJECT_NAME,
        "tagline": settings.TAGLINE,
        "version": "1.0.0",
        "docs": "/docs"
    }

if __name__ == "__main__":
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=8000, reload=True)
