from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status, Response, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from jose import JWTError

from backend.app.core.database import get_db
from backend.app.core.security import verify_password, get_password_hash, create_access_token, decode_access_token
from backend.app.models.models import User, AuditLog
from backend.app.schemas.schemas import ApiResponse, UserRegister, UserLogin, UserResponse, Token

router = APIRouter()

# Dependency to get current user from JWT token in header
async def get_current_user(request: Request, db: AsyncSession = Depends(get_db)) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    # Try reading token from Authorization header or cookie
    auth_header = request.headers.get("Authorization")
    token = None
    if auth_header and auth_header.startswith("Bearer "):
        token = auth_header.split(" ")[1]
    else:
        token = request.cookies.get("access_token")
        
    if not token:
        raise credentials_exception
        
    email = decode_access_token(token)
    if email is None:
        raise credentials_exception
        
    result = await db.execute(select(User).filter(User.email == email))
    user = result.scalars().first()
    if user is None:
        raise credentials_exception
    return user

# Dependency to check if user is admin
async def get_current_admin(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="The user does not have enough privileges"
        )
    return current_user

@router.post("/register", response_model=ApiResponse)
async def register(user_in: UserRegister, request: Request, db: AsyncSession = Depends(get_db)):
    # Check if user already exists
    result = await db.execute(select(User).filter(User.email == user_in.email))
    existing_user = result.scalars().first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The user with this email already exists in the system."
        )
        
    hashed_password = get_password_hash(user_in.password)
    
    # Create default admin role for first user, user role for others
    # This helps initialize the app with an admin role easily.
    result_users = await db.execute(select(User))
    any_users = result_users.scalars().first()
    role = "admin" if not any_users else "user"
    
    new_user = User(
        name=user_in.name,
        email=user_in.email,
        password_hash=hashed_password,
        role=role,
        avatar_url=f"https://api.dicebear.com/7.x/adventurer/svg?seed={user_in.name.replace(' ', '')}"
    )
    db.add(new_user)
    await db.flush() # Populate new_user.id
    
    # Log the action
    audit_log = AuditLog(
        user_id=new_user.id,
        action="User registered",
        ip_address=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent")
    )
    db.add(audit_log)
    await db.commit()
    await db.refresh(new_user)
    
    user_response = UserResponse.from_orm(new_user)
    return ApiResponse(
        success=True,
        data={"user": user_response},
        message="Registration successful"
    )

@router.post("/login", response_model=ApiResponse)
async def login(response: Response, user_in: UserLogin, request: Request, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).filter(User.email == user_in.email))
    user = result.scalars().first()
    if not user or not verify_password(user_in.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incorrect email or password"
        )
        
    # Update last login time
    user.last_login = datetime.utcnow()
    
    # Log the action
    audit_log = AuditLog(
        user_id=user.id,
        action="User logged in",
        ip_address=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent")
    )
    db.add(audit_log)
    await db.commit()
    await db.refresh(user)
    
    token = create_access_token(subject=user.email)
    user_response = UserResponse.from_orm(user)
    
    # Also set a secure httpOnly cookie (optional, nice-to-have backup)
    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        max_age=60*24*60,
        samesite="lax",
        secure=False # set True in HTTPS production
    )
    
    return ApiResponse(
        success=True,
        data={
            "access_token": token,
            "token_type": "bearer",
            "user": user_response
        },
        message="Login successful"
    )

@router.post("/logout", response_model=ApiResponse)
async def logout(response: Response):
    response.delete_cookie("access_token")
    return ApiResponse(
        success=True,
        message="Successfully logged out"
    )

@router.get("/me", response_model=ApiResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    user_response = UserResponse.from_orm(current_user)
    return ApiResponse(
        success=True,
        data={"user": user_response},
        message="Profile details retrieved"
    )
