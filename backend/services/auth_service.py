"""
Authentication Service
Handles JWT token generation and validation
"""

import jwt
import os
from datetime import datetime, timedelta
from typing import Optional, Dict

class AuthService:
    def __init__(self):
        self.secret_key = os.getenv("JWT_SECRET_KEY", "your-super-secret-jwt-key-change-in-production")
        self.algorithm = "HS256"
        self.token_expiry_hours = 24
    
    def generate_token(self, user_id: str, user_type: str, email: str) -> str:
        """Generate JWT token"""
        payload = {
            "user_id": user_id,
            "user_type": user_type,
            "email": email,
            "exp": datetime.utcnow() + timedelta(hours=self.token_expiry_hours),
            "iat": datetime.utcnow()
        }
        token = jwt.encode(payload, self.secret_key, algorithm=self.algorithm)
        return token
    
    def verify_token(self, token: str) -> Optional[Dict]:
        """Verify and decode JWT token"""
        try:
            payload = jwt.decode(token, self.secret_key, algorithms=[self.algorithm])
            return payload
        except jwt.ExpiredSignatureError:
            return None
        except jwt.InvalidTokenError:
            return None
    
    def login(self, email: str, password: str, user_type: str) -> Optional[Dict]:
        """
        Login user (simplified for prototype)
        In production, verify against Firebase Auth or database
        """
        # For prototype, accept any credentials
        # In production, integrate with Firebase Auth or database
        
        # Generate user_id based on email
        user_id = f"{user_type}_{email.replace('@', '_').replace('.', '_')}"
        
        # Generate token
        token = self.generate_token(user_id, user_type, email)
        
        return {
            "token": token,
            "user_id": user_id,
            "email": email,
            "user_type": user_type
        }
