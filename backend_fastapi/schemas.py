from pydantic import BaseModel
from datetime import date

class UserCreate(BaseModel):
    full_name: str
    mobile: str
    dob: date
    email: str
    gender: str
    course: str
    address: str
    password: str
class LoginUser(BaseModel):
        email: str
        password: str

class UserUpdate(BaseModel):
    full_name: str
    mobile: str
    dob: date
    email: str
    gender: str
    course: str
    address: str

class UserStatusUpdate(BaseModel):
    status: str # 'approved' or 'rejected'