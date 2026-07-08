from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import text, inspect
from database import engine, Base, SessionLocal
import models
import schemas
import hashlib
import os
import re

# Create database tables if they do not exist
Base.metadata.create_all(bind=engine)

# Dynamically add the status column if it does not exist
with engine.connect() as conn:
    inspector = inspect(engine)
    columns = [col['name'] for col in inspector.get_columns('users')]
    if 'status' not in columns:
        conn.execute(text("ALTER TABLE users ADD COLUMN status VARCHAR(20) DEFAULT 'pending'"))
        conn.commit()

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all for local development & testing
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ADMIN_EMAIL = "admin@institute.com"
ADMIN_PASSWORD = "Mayuresh@25"

def hash_password(password: str) -> str:
    salt = os.urandom(16)
    hash_bytes = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt, 100000)
    return f"{salt.hex()}:{hash_bytes.hex()}"

def verify_password(password: str, hashed_password: str) -> bool:
    if ":" not in hashed_password:
        # Legacy plain-text passwords check
        return password == hashed_password
    try:
        salt_hex, hash_hex = hashed_password.split(':')
        salt = bytes.fromhex(salt_hex)
        hash_bytes = bytes.fromhex(hash_hex)
        new_hash = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt, 100000)
        return new_hash == hash_bytes
    except Exception:
        return False

def validate_password(password: str) -> bool:
    if len(password) < 8:
        return False
    if not re.search(r'[A-Z]', password):
        return False
    if not re.search(r'[a-z]', password):
        return False
    if not re.search(r'[0-9]', password):
        return False
    if not re.search(r'[^A-Za-z0-9]', password):
        return False
    return True

@app.get("/")
def home():
    return {"message": "Welcome to Institute API"}

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@app.post("/signup")
def signup(user: schemas.UserCreate, db: Session = Depends(get_db)):
    # Normalize email to lowercase
    email_lower = user.email.strip().lower()
    
    # Check if email already exists
    existing = db.query(models.User).filter(models.User.email == email_lower).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    # Validate password requirements (at least 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char)
    if not validate_password(user.password):
        raise HTTPException(
            status_code=400,
            detail="Password must be at least 8 characters long, and contain at least one uppercase letter, one lowercase letter, one number, and one special character."
        )

    new_user = models.User(
        full_name=user.full_name,
        mobile=user.mobile,
        dob=user.dob,
        email=email_lower,
        gender=user.gender,
        course=user.course,
        address=user.address,
        password=hash_password(user.password),
        status="pending"
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {"message": "User Registered Successfully"}

@app.post("/login")
def login(user: schemas.LoginUser, db: Session = Depends(get_db)):
    email_lower = user.email.strip().lower()

    # Check Admin Credentials
    if email_lower == ADMIN_EMAIL.lower() and user.password == ADMIN_PASSWORD:
        return {
            "message": "Admin Login Successfully",
            "success": True,
            "role": "admin",
            "user": {
                "email": ADMIN_EMAIL,
                "full_name": "Mayuresh Bhagat",
                "role": "admin"
            }
        }

    existing_user = db.query(models.User).filter(
        models.User.email == email_lower
    ).first()

    if not existing_user:
        return {"message": "Invalid Email or Password", "success": False}

    if not verify_password(user.password, existing_user.password):
        return {"message": "Invalid Email or Password", "success": False}

    if existing_user.status == "pending":
        return {
            "message": "Your registration is pending approval by the administrator.",
            "success": False,
            "status": "pending"
        }

    if existing_user.status == "rejected":
        return {
            "message": "Your registration has been rejected by the administrator.",
            "success": False,
            "status": "rejected"
        }

    return {
        "message": "Login Successfully",
        "success": True,
        "role": "user",
        "user": {
            "id": existing_user.id,
            "email": existing_user.email,
            "full_name": existing_user.full_name,
            "mobile": existing_user.mobile,
            "dob": str(existing_user.dob),
            "gender": existing_user.gender,
            "course": existing_user.course,
            "address": existing_user.address,
            "status": existing_user.status
        }
    }


# USER PROFILE ENDPOINTS
@app.get("/users/{user_id}")
def get_user_profile(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@app.put("/users/{user_id}")
def update_user_profile(user_id: int, user_data: schemas.UserUpdate, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user.full_name = user_data.full_name
    user.mobile = user_data.mobile
    user.dob = user_data.dob
    user.email = user_data.email
    user.gender = user_data.gender
    user.course = user_data.course
    user.address = user_data.address
    
    db.commit()
    db.refresh(user)
    return {"message": "Profile updated successfully", "user": user}

@app.delete("/users/{user_id}")
def delete_user_profile(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()
    return {"message": "Account deleted successfully"}


# ADMIN MANAGEMENT ENDPOINTS
@app.get("/admin/users")
def get_all_users(db: Session = Depends(get_db)):
    users = db.query(models.User).all()
    return users

@app.put("/admin/users/{user_id}/status")
def update_user_status(user_id: int, status_data: schemas.UserStatusUpdate, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if status_data.status not in ["approved", "rejected", "pending"]:
        raise HTTPException(status_code=400, detail="Invalid status")
        
    user.status = status_data.status
    db.commit()
    db.refresh(user)
    return {"message": f"User status updated to {status_data.status} successfully", "user": user}

@app.put("/admin/users/{user_id}")
def admin_update_user(user_id: int, user_data: schemas.UserUpdate, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    user.full_name = user_data.full_name
    user.mobile = user_data.mobile
    user.dob = user_data.dob
    user.email = user_data.email
    user.gender = user_data.gender
    user.course = user_data.course
    user.address = user_data.address
    
    db.commit()
    db.refresh(user)
    return {"message": "User updated successfully", "user": user}

@app.delete("/admin/users/{user_id}")
def admin_delete_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()
    return {"message": "User deleted successfully"}