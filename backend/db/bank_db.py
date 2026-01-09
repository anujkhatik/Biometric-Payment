"""
Bank Database Operations
Handles all bank-related database queries
"""

from sqlalchemy.orm import Session
from db.models import (
    get_session, BankUser, BankAccount, Transaction, Merchant, BiometricTemplate
)
from datetime import datetime
import uuid
import json

class BankDB:
    def __init__(self):
        self.default_account = {
            "account_number": "50100012345678",
            "holder_name": "Anuj Khatik",
            "bank_name": "HDFC Bank",
            "ifsc": "HDFC0001234",
            "balance": 50000.0,
            "currency": "INR",
            "status": "ACTIVE"
        }
    
    def seed_default_account(self):
        """Seed the hardcoded bank account"""
        try:
            session = get_session()
            account = session.query(BankAccount).filter_by(
                account_number=self.default_account["account_number"]
            ).first()
            
            if not account:
                new_account = BankAccount(
                    account_number=self.default_account["account_number"],
                    user_id=f"user_{uuid.uuid4().hex[:8]}",
                    holder_name=self.default_account["holder_name"],
                    bank_name=self.default_account["bank_name"],
                    ifsc=self.default_account["ifsc"],
                    balance=self.default_account["balance"],
                    currency=self.default_account["currency"],
                    status=self.default_account["status"]
                )
                session.add(new_account)
                session.commit()
                print(f"Seeded default account: {self.default_account['account_number']}")
            session.close()
        except Exception as e:
            print(f"Error seeding default account: {e}")
    
    def get_account(self, account_number: str, ifsc: str = None):
        """Get account by account number and optionally IFSC"""
        try:
            session = get_session()
            query = session.query(BankAccount).filter_by(account_number=account_number)
            if ifsc:
                query = query.filter_by(ifsc=ifsc)
            account = query.first()
            
            if account:
                result = {
                    "account_number": account.account_number,
                    "user_id": account.user_id,
                    "holder_name": account.holder_name,
                    "bank_name": account.bank_name,
                    "ifsc": account.ifsc,
                    "balance": account.balance,
                    "currency": account.currency,
                    "status": account.status
                }
                session.close()
                return result
            session.close()
            return None
        except Exception as e:
            print(f"Error getting account: {e}")
            return None
    
    def get_account_by_user(self, account_number: str):
        """Get account by account number only"""
        return self.get_account(account_number)
    
    def debit_account(self, account_number: str, amount: float):
        """Debit amount from account"""
        try:
            session = get_session()
            account = session.query(BankAccount).filter_by(
                account_number=account_number
            ).first()
            
            if not account:
                session.close()
                return False, "Account not found"
            
            if account.balance < amount:
                session.close()
                return False, "Insufficient balance"
            
            account.balance -= amount
            session.commit()
            session.close()
            return True, "Debit successful"
        except Exception as e:
            return False, str(e)
    
    def credit_account(self, account_number: str, amount: float):
        """Credit amount to account"""
        try:
            session = get_session()
            account = session.query(BankAccount).filter_by(
                account_number=account_number
            ).first()
            
            if not account:
                session.close()
                return False, "Account not found"
            
            account.balance += amount
            session.commit()
            session.close()
            return True, "Credit successful"
        except Exception as e:
            return False, str(e)
    
    def create_transaction(self, account_number: str, merchant_id: str, amount: float,
                          tx_type: str, payment_mode: str, status: str = "SUCCESS",
                          metadata: dict = None):
        """Create a transaction record"""
        try:
            session = get_session()
            transaction_id = f"txn_{uuid.uuid4().hex[:12]}"
            
            transaction = Transaction(
                transaction_id=transaction_id,
                account_number=account_number,
                merchant_id=merchant_id,
                amount=amount,
                type=tx_type,
                payment_mode=payment_mode,
                status=status,
                metadata=json.dumps(metadata or {}),
                created_at=datetime.utcnow()
            )
            
            session.add(transaction)
            session.commit()
            session.close()
            return transaction_id
        except Exception as e:
            print(f"Error creating transaction: {e}")
            return None
    
    def get_user_transactions(self, user_id: str, limit: int = 50):
        """Get transactions for a user (via account)"""
        try:
            session = get_session()
            # First find user's account
            account = session.query(BankAccount).filter_by(user_id=user_id).first()
            if not account:
                session.close()
                return []
            
            transactions = session.query(Transaction).filter_by(
                account_number=account.account_number
            ).order_by(Transaction.created_at.desc()).limit(limit).all()
            
            result = []
            for tx in transactions:
                result.append({
                    "transaction_id": tx.transaction_id,
                    "amount": tx.amount,
                    "type": tx.type,
                    "payment_mode": tx.payment_mode,
                    "status": tx.status,
                    "merchant_id": tx.merchant_id,
                    "timestamp": tx.created_at.isoformat(),
                    "metadata": json.loads(tx.metadata) if tx.metadata else {}
                })
            
            session.close()
            return result
        except Exception as e:
            print(f"Error getting user transactions: {e}")
            return []
    
    def get_merchant_transactions(self, merchant_id: str, limit: int = 50):
        """Get transactions for a merchant"""
        try:
            session = get_session()
            transactions = session.query(Transaction).filter_by(
                merchant_id=merchant_id
            ).order_by(Transaction.created_at.desc()).limit(limit).all()
            
            result = []
            for tx in transactions:
                result.append({
                    "transaction_id": tx.transaction_id,
                    "account_number": tx.account_number,
                    "amount": tx.amount,
                    "type": tx.type,
                    "payment_mode": tx.payment_mode,
                    "status": tx.status,
                    "timestamp": tx.created_at.isoformat(),
                    "metadata": json.loads(tx.metadata) if tx.metadata else {}
                })
            
            session.close()
            return result
        except Exception as e:
            print(f"Error getting merchant transactions: {e}")
            return []
    
    def get_biometric_template(self, account_number: str):
        """Get biometric template for account"""
        try:
            session = get_session()
            template = session.query(BiometricTemplate).filter_by(
                account_number=account_number,
                status="ACTIVE"
            ).first()
            
            if template:
                result = {
                    "biometric_id": template.biometric_id,
                    "user_id": template.user_id,
                    "account_number": template.account_number,
                    "embedding": json.loads(template.embedding) if template.embedding else None
                }
                session.close()
                return result
            session.close()
            return None
        except Exception as e:
            print(f"Error getting biometric template: {e}")
            return None
    
    def save_biometric_template(self, user_id: str, account_number: str, embedding: list):
        """Save biometric template"""
        try:
            session = get_session()
            biometric_id = f"bio_{uuid.uuid4().hex[:12]}"
            
            # Deactivate old templates
            old_templates = session.query(BiometricTemplate).filter_by(
                account_number=account_number
            ).all()
            for old in old_templates:
                old.status = "INACTIVE"
            
            # Create new template
            template = BiometricTemplate(
                biometric_id=biometric_id,
                user_id=user_id,
                account_number=account_number,
                embedding=json.dumps(embedding),
                status="ACTIVE"
            )
            
            session.add(template)
            session.commit()
            session.close()
            return biometric_id
        except Exception as e:
            print(f"Error saving biometric template: {e}")
            return None
