from sqlalchemy import Column, Integer, String, Date
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(100))
    mobile = Column(String(15))
    dob = Column(Date)
    email = Column(String(100))
    gender = Column(String(10))
    course = Column(String(100))
    address = Column(String(255))
    password = Column(String(255))
    status = Column(String(20), default="pending")