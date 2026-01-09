"""
FastAPI Backend for Biometric Payment System
Hosted on Render.com (Free Tier)
"""

from fastapi import FastAPI, HTTPException, Depends, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from typing import Optional, List
import uvicorn
import os
from datetime import datetime

from db.models import init_db
from db.bank_db import BankDB
from services.biometric_service import BiometricService
from services.payment_service import PaymentService
from services.auth_service import AuthService

app = FastAPI(title="Biometric Payment System API", version="1.0.0")

# CORS middleware - allow all origins for prototype
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()

# Initialize services
bank_db = BankDB()
biometric_service = BiometricService()
payment_service = PaymentService(bank_db, biometric_service)
auth_service = AuthService()

# Initialize database on startup
@app.on_event("startup")
async def startup_event():
    init_db()
    # Seed hardcoded bank account
    bank_db.seed_default_account()

# ==================== AUTH APIs ====================

class LoginRequest(BaseModel):
    email: str
    password: str
    user_type: str  # "wallet" or "pos"

class LoginResponse(BaseModel):
    token: str
    user_id: str
    user_type: str

@app.post("/auth/login", response_model=LoginResponse)
async def login(request: LoginRequest):
    """Login for both Wallet and POS users"""
    try:
        result = auth_service.login(request.email, request.password, request.user_type)
        if result:
            return LoginResponse(
                token=result["token"],
                user_id=result["user_id"],
                user_type=request.user_type
            )
        raise HTTPException(status_code=401, detail="Invalid credentials")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ==================== WALLET APIs ====================

class KYCUploadResponse(BaseModel):
    success: bool
    kyc_id: str
    message: str

@app.post("/wallet/kyc/upload")
async def upload_kyc(
    file: UploadFile = File(...),
    user_id: str = None,
    kyc_type: str = "identity"
):
    """Upload KYC documents for wallet user"""
    try:
        # In production, save to Firebase Storage
        # For prototype, we'll just validate
        contents = await file.read()
        if len(contents) == 0:
            raise HTTPException(status_code=400, detail="Empty file")
        
        # Return success (actual upload would go to Firebase Storage)
        return KYCUploadResponse(
            success=True,
            kyc_id=f"kyc_{datetime.now().timestamp()}",
            message="KYC uploaded successfully"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class BankValidateRequest(BaseModel):
    account_number: str
    ifsc: str
    account_holder: str

class BankValidateResponse(BaseModel):
    valid: bool
    bank_name: str
    account_number: str
    message: str

@app.post("/wallet/bank/validate", response_model=BankValidateResponse)
async def validate_bank_account(request: BankValidateRequest):
    """Validate bank account linking"""
    try:
        # Check if account exists in bank DB
        account = bank_db.get_account(request.account_number, request.ifsc)
        if account and account["holder_name"].upper() == request.account_holder.upper():
            return BankValidateResponse(
                valid=True,
                bank_name=account["bank_name"],
                account_number=request.account_number,
                message="Account validated successfully"
            )
        return BankValidateResponse(
            valid=False,
            bank_name="",
            account_number=request.account_number,
            message="Account not found or invalid"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class TransactionHistoryResponse(BaseModel):
    transactions: List[dict]
    total: int

@app.get("/wallet/history/{user_id}")
async def get_wallet_history(user_id: str, limit: int = 50):
    """Get wallet transaction history"""
    try:
        transactions = bank_db.get_user_transactions(user_id, limit)
        return TransactionHistoryResponse(
            transactions=transactions,
            total=len(transactions)
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ==================== POS APIs ====================

class PaymentInitiateRequest(BaseModel):
    merchant_id: str
    amount: float
    payment_mode: str  # "face_scan", "upi", "card", "netbanking", "palm_vein"
    metadata: Optional[dict] = None

class PaymentResponse(BaseModel):
    success: bool
    transaction_id: str
    amount: float
    message: str
    timestamp: str

@app.post("/pos/payment/initiate", response_model=PaymentResponse)
async def initiate_payment(request: PaymentInitiateRequest):
    """Initiate payment from POS"""
    try:
        result = await payment_service.process_payment(
            merchant_id=request.merchant_id,
            amount=request.amount,
            payment_mode=request.payment_mode,
            metadata=request.metadata or {}
        )
        return PaymentResponse(
            success=result["success"],
            transaction_id=result["transaction_id"],
            amount=request.amount,
            message=result["message"],
            timestamp=result["timestamp"]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class BiometricMatchRequest(BaseModel):
    face_image_base64: str
    merchant_id: str
    amount: float
    liveness_passed: bool

class BiometricMatchResponse(BaseModel):
    matched: bool
    user_id: Optional[str] = None
    confidence: float
    message: str
    transaction_id: Optional[str] = None

@app.post("/pos/biometric/match", response_model=BiometricMatchResponse)
async def match_biometric(request: BiometricMatchRequest):
    """Match biometric face for payment"""
    try:
        if not request.liveness_passed:
            return BiometricMatchResponse(
                matched=False,
                confidence=0.0,
                message="Liveness check failed"
            )
        
        # Match face
        match_result = biometric_service.match_face(request.face_image_base64)
        
        if match_result["matched"]:
            # Process payment
            payment_result = await payment_service.process_payment(
                merchant_id=request.merchant_id,
                amount=request.amount,
                payment_mode="face_scan",
                metadata={
                    "user_id": match_result["user_id"],
                    "biometric_match": True
                }
            )
            
            return BiometricMatchResponse(
                matched=True,
                user_id=match_result["user_id"],
                confidence=match_result["confidence"],
                message="Payment successful",
                transaction_id=payment_result["transaction_id"]
            )
        else:
            return BiometricMatchResponse(
                matched=False,
                confidence=match_result.get("confidence", 0.0),
                message="Face not recognized"
            )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/pos/payment-modes")
async def get_payment_modes():
    """Get available payment modes"""
    return {
        "modes": [
            {"id": "face_scan", "name": "Face Scan", "enabled": True},
            {"id": "palm_vein", "name": "Palm Vein", "enabled": False},  # Stub
            {"id": "upi", "name": "UPI", "enabled": True},
            {"id": "card", "name": "Card", "enabled": True},
            {"id": "netbanking", "name": "Net Banking", "enabled": True}
        ]
    }

@app.get("/pos/history/{merchant_id}")
async def get_pos_history(merchant_id: str, limit: int = 50):
    """Get POS transaction history"""
    try:
        transactions = bank_db.get_merchant_transactions(merchant_id, limit)
        return {
            "transactions": transactions,
            "total": len(transactions)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ==================== BIOMETRIC APIs ====================

class BiometricEnrollRequest(BaseModel):
    user_id: str
    face_image_base64: str
    account_number: str

class BiometricEnrollResponse(BaseModel):
    success: bool
    biometric_id: str
    message: str

@app.post("/biometric/enroll", response_model=BiometricEnrollResponse)
async def enroll_biometric(request: BiometricEnrollRequest):
    """Enroll user's face biometric"""
    try:
        # Verify account exists
        account = bank_db.get_account_by_user(request.account_number)
        if not account:
            raise HTTPException(status_code=404, detail="Account not found")
        
        # Enroll face
        result = biometric_service.enroll_face(
            user_id=request.user_id,
            account_number=request.account_number,
            face_image_base64=request.face_image_base64
        )
        
        return BiometricEnrollResponse(
            success=True,
            biometric_id=result["biometric_id"],
            message="Face enrolled successfully"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/biometric/match")
async def match_biometric_standalone(request: BiometricMatchRequest):
    """Standalone biometric matching endpoint"""
    try:
        result = biometric_service.match_face(request.face_image_base64)
        return {
            "matched": result["matched"],
            "user_id": result.get("user_id"),
            "confidence": result.get("confidence", 0.0),
            "message": result.get("message", "Match completed")
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ==================== BANK APIs ====================

class BalanceResponse(BaseModel):
    account_number: str
    balance: float
    currency: str

@app.get("/bank/balance/{account_number}")
async def get_balance(account_number: str):
    """Get account balance"""
    try:
        account = bank_db.get_account_by_user(account_number)
        if not account:
            raise HTTPException(status_code=404, detail="Account not found")
        
        return BalanceResponse(
            account_number=account_number,
            balance=account["balance"],
            currency="INR"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/payment/initiate")
async def initiate_bank_payment(request: PaymentInitiateRequest):
    """Direct bank payment initiation"""
    try:
        result = await payment_service.process_payment(
            merchant_id=request.merchant_id,
            amount=request.amount,
            payment_mode=request.payment_mode,
            metadata=request.metadata or {}
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Health check
@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "biometric-payment-backend"}

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
