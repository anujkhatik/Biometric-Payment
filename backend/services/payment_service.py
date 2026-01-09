"""
Payment Service - Handles all payment processing
"""

from datetime import datetime
import uuid
import random
from typing import Dict

from db.bank_db import BankDB
from services.biometric_service import BiometricService

class PaymentService:
    def __init__(self, bank_db: BankDB, biometric_service: BiometricService):
        self.bank_db = bank_db
        self.biometric_service = biometric_service
    
    async def process_payment(self, merchant_id: str, amount: float, 
                             payment_mode: str, metadata: Dict) -> Dict:
        """
        Process payment based on payment mode
        """
        try:
            # Get user account from metadata (if provided)
            account_number = metadata.get("account_number")
            user_id = metadata.get("user_id")
            
            # If account not provided, use default account for prototype
            if not account_number:
                account_number = "50100012345678"  # Default hardcoded account
            
            # Verify account exists
            account = self.bank_db.get_account_by_user(account_number)
            if not account:
                return {
                    "success": False,
                    "transaction_id": None,
                    "message": "Account not found",
                    "timestamp": datetime.utcnow().isoformat()
                }
            
            # Handle different payment modes
            if payment_mode == "face_scan":
                return await self._process_face_payment(
                    merchant_id, amount, account_number, metadata
                )
            elif payment_mode == "upi":
                return await self._process_upi_payment(
                    merchant_id, amount, account_number, metadata
                )
            elif payment_mode == "card":
                return await self._process_card_payment(
                    merchant_id, amount, account_number, metadata
                )
            elif payment_mode == "netbanking":
                return await self._process_netbanking_payment(
                    merchant_id, amount, account_number, metadata
                )
            elif payment_mode == "palm_vein":
                # Stub for future implementation
                return {
                    "success": False,
                    "transaction_id": None,
                    "message": "Palm vein payment not yet implemented",
                    "timestamp": datetime.utcnow().isoformat()
                }
            else:
                return {
                    "success": False,
                    "transaction_id": None,
                    "message": f"Unknown payment mode: {payment_mode}",
                    "timestamp": datetime.utcnow().isoformat()
                }
        except Exception as e:
            return {
                "success": False,
                "transaction_id": None,
                "message": f"Payment processing error: {str(e)}",
                "timestamp": datetime.utcnow().isoformat()
            }
    
    async def _process_face_payment(self, merchant_id: str, amount: float,
                                    account_number: str, metadata: Dict) -> Dict:
        """Process face scan payment"""
        # Face matching should already be done, just process debit
        success, message = self.bank_db.debit_account(account_number, amount)
        
        if success:
            transaction_id = self.bank_db.create_transaction(
                account_number=account_number,
                merchant_id=merchant_id,
                amount=amount,
                tx_type="DEBIT",
                payment_mode="face_scan",
                status="SUCCESS",
                metadata=metadata
            )
            
            # Credit merchant (simplified - in production, handle settlement)
            # For prototype, just log the credit
            
            return {
                "success": True,
                "transaction_id": transaction_id,
                "message": "Payment successful via face scan",
                "timestamp": datetime.utcnow().isoformat()
            }
        else:
            transaction_id = self.bank_db.create_transaction(
                account_number=account_number,
                merchant_id=merchant_id,
                amount=amount,
                tx_type="DEBIT",
                payment_mode="face_scan",
                status="FAILED",
                metadata={**metadata, "error": message}
            )
            
            return {
                "success": False,
                "transaction_id": transaction_id,
                "message": message,
                "timestamp": datetime.utcnow().isoformat()
            }
    
    async def _process_upi_payment(self, merchant_id: str, amount: float,
                                   account_number: str, metadata: Dict) -> Dict:
        """Process UPI payment (simulated)"""
        # Simulate UPI transfer
        # In production, integrate with actual UPI gateway
        upi_id = metadata.get("upi_id")
        pin = metadata.get("pin")  # Should be hashed in production
        
        # For prototype, simulate success/failure randomly (90% success)
        success = random.random() < 0.9
        
        if success:
            debit_success, message = self.bank_db.debit_account(account_number, amount)
            if debit_success:
                transaction_id = self.bank_db.create_transaction(
                    account_number=account_number,
                    merchant_id=merchant_id,
                    amount=amount,
                    tx_type="DEBIT",
                    payment_mode="upi",
                    status="SUCCESS",
                    metadata=metadata
                )
                
                return {
                    "success": True,
                    "transaction_id": transaction_id,
                    "message": "UPI payment successful",
                    "timestamp": datetime.utcnow().isoformat()
                }
            else:
                return {
                    "success": False,
                    "transaction_id": None,
                    "message": message,
                    "timestamp": datetime.utcnow().isoformat()
                }
        else:
            transaction_id = self.bank_db.create_transaction(
                account_number=account_number,
                merchant_id=merchant_id,
                amount=amount,
                tx_type="DEBIT",
                payment_mode="upi",
                status="FAILED",
                metadata={**metadata, "error": "UPI payment failed"}
            )
            
            return {
                "success": False,
                "transaction_id": transaction_id,
                "message": "UPI payment failed",
                "timestamp": datetime.utcnow().isoformat()
            }
    
    async def _process_card_payment(self, merchant_id: str, amount: float,
                                    account_number: str, metadata: Dict) -> Dict:
        """Process card payment (simulated)"""
        card_number = metadata.get("card_number")
        cvv = metadata.get("cvv")
        expiry = metadata.get("expiry")
        
        # For prototype, simulate success/failure (85% success)
        success = random.random() < 0.85
        
        if success:
            debit_success, message = self.bank_db.debit_account(account_number, amount)
            if debit_success:
                transaction_id = self.bank_db.create_transaction(
                    account_number=account_number,
                    merchant_id=merchant_id,
                    amount=amount,
                    tx_type="DEBIT",
                    payment_mode="card",
                    status="SUCCESS",
                    metadata={**metadata, "card_last4": card_number[-4:] if card_number else "****"}
                )
                
                return {
                    "success": True,
                    "transaction_id": transaction_id,
                    "message": "Card payment successful",
                    "timestamp": datetime.utcnow().isoformat()
                }
            else:
                return {
                    "success": False,
                    "transaction_id": None,
                    "message": message,
                    "timestamp": datetime.utcnow().isoformat()
                }
        else:
            transaction_id = self.bank_db.create_transaction(
                account_number=account_number,
                merchant_id=merchant_id,
                amount=amount,
                tx_type="DEBIT",
                payment_mode="card",
                status="FAILED",
                metadata={**metadata, "error": "Card payment declined"}
            )
            
            return {
                "success": False,
                "transaction_id": transaction_id,
                "message": "Card payment declined",
                "timestamp": datetime.utcnow().isoformat()
            }
    
    async def _process_netbanking_payment(self, merchant_id: str, amount: float,
                                          account_number: str, metadata: Dict) -> Dict:
        """Process net banking payment (simulated)"""
        bank_name = metadata.get("bank_name")
        otp = metadata.get("otp")
        
        # For prototype, simulate success/failure (80% success)
        success = random.random() < 0.8 and otp == "123456"  # Default OTP for prototype
        
        if success:
            debit_success, message = self.bank_db.debit_account(account_number, amount)
            if debit_success:
                transaction_id = self.bank_db.create_transaction(
                    account_number=account_number,
                    merchant_id=merchant_id,
                    amount=amount,
                    tx_type="DEBIT",
                    payment_mode="netbanking",
                    status="SUCCESS",
                    metadata=metadata
                )
                
                return {
                    "success": True,
                    "transaction_id": transaction_id,
                    "message": "Net banking payment successful",
                    "timestamp": datetime.utcnow().isoformat()
                }
            else:
                return {
                    "success": False,
                    "transaction_id": None,
                    "message": message,
                    "timestamp": datetime.utcnow().isoformat()
                }
        else:
            transaction_id = self.bank_db.create_transaction(
                account_number=account_number,
                merchant_id=merchant_id,
                amount=amount,
                tx_type="DEBIT",
                payment_mode="netbanking",
                status="FAILED",
                metadata={**metadata, "error": "Net banking payment failed - Invalid OTP"}
            )
            
            return {
                "success": False,
                "transaction_id": transaction_id,
                "message": "Net banking payment failed - Invalid OTP",
                "timestamp": datetime.utcnow().isoformat()
            }
