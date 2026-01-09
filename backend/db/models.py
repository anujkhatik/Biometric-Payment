"""
Database Models for Bank Database (Neon Postgres)
"""

from sqlalchemy import create_engine, Column, String, Float, DateTime, Boolean, Integer, Text
from sqlalchemy.orm import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from datetime import datetime

Base = declarative_base()

class BankUser(Base):
    __tablename__ = "bank_users"
    
    user_id = Column(String, primary_key=True)
    email = Column(String, unique=True, nullable=False)
    full_name = Column(String, nullable=False)
    phone = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    status = Column(String, default="ACTIVE")

class BankAccount(Base):
    __tablename__ = "bank_accounts"
    
    account_number = Column(String, primary_key=True)
    user_id = Column(String, nullable=False)
    holder_name = Column(String, nullable=False)
    bank_name = Column(String, nullable=False)
    ifsc = Column(String, nullable=False)
    balance = Column(Float, default=0.0)
    currency = Column(String, default="INR")
    status = Column(String, default="ACTIVE")
    created_at = Column(DateTime, default=datetime.utcnow)

class BiometricTemplate(Base):
    __tablename__ = "bank_biometric_templates"
    
    biometric_id = Column(String, primary_key=True)
    user_id = Column(String, nullable=False)
    account_number = Column(String, nullable=False)
    embedding = Column(Text)  # JSON array of floats
    created_at = Column(DateTime, default=datetime.utcnow)
    status = Column(String, default="ACTIVE")

class Transaction(Base):
    __tablename__ = "bank_transactions"
    
    transaction_id = Column(String, primary_key=True)
    account_number = Column(String, nullable=False)
    merchant_id = Column(String, nullable=False)
    amount = Column(Float, nullable=False)
    type = Column(String, nullable=False)  # "DEBIT" or "CREDIT"
    payment_mode = Column(String, nullable=False)
    status = Column(String, default="PENDING")  # "PENDING", "SUCCESS", "FAILED"
    metadata = Column(Text)  # JSON string
    created_at = Column(DateTime, default=datetime.utcnow)

class Merchant(Base):
    __tablename__ = "bank_merchants"
    
    merchant_id = Column(String, primary_key=True)
    merchant_name = Column(String, nullable=False)
    email = Column(String, unique=True)
    phone = Column(String)
    status = Column(String, default="ACTIVE")
    created_at = Column(DateTime, default=datetime.utcnow)
    settlement_account = Column(String)  # Account number for settlements

def get_database_url():
    """Get database URL from environment"""
    return os.getenv("DATABASE_URL", "postgresql://user:pass@localhost:5432/biometric_payment")

def init_db():
    """Initialize database tables"""
    database_url = get_database_url()
    engine = create_engine(database_url, echo=False)
    Base.metadata.create_all(engine)
    return engine

def get_session():
    """Get database session"""
    database_url = get_database_url()
    engine = create_engine(database_url, echo=False)
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    return SessionLocal()
