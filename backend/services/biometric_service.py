"""
Biometric Service - Face Recognition
Handles face enrollment and matching using InsightFace/ONNX and FAISS
"""

import cv2
import numpy as np
import base64
from io import BytesIO
from PIL import Image
import json
import os
from typing import Optional, Dict
import faiss

from db.bank_db import BankDB

class BiometricService:
    def __init__(self):
        self.bank_db = BankDB()
        self.embedding_size = 512  # Standard face embedding size
        self.similarity_threshold = 0.6  # Cosine similarity threshold
        
        # Initialize FAISS index (in-memory for prototype)
        # In production, use persisted FAISS index
        self.faiss_index = faiss.IndexFlatIP(self.embedding_size)  # Inner product for cosine similarity
        self.user_ids = []  # Map index position to user_id
        
        # Load pre-computed embeddings if available
        self._load_embeddings()
    
    def _load_embeddings(self):
        """Load existing embeddings from database into FAISS"""
        # This is a simplified version - in production, load all templates
        # For prototype, we'll load on-demand
        pass
    
    def _preprocess_image(self, image_base64: str) -> Optional[np.ndarray]:
        """Preprocess base64 image for face detection"""
        try:
            # Decode base64
            image_data = base64.b64decode(image_base64.split(',')[-1])
            image = Image.open(BytesIO(image_data))
            image_rgb = np.array(image.convert('RGB'))
            
            # Convert to BGR for OpenCV
            image_bgr = cv2.cvtColor(image_rgb, cv2.COLOR_RGB2BGR)
            
            return image_bgr
        except Exception as e:
            print(f"Error preprocessing image: {e}")
            return None
    
    def _extract_face_embedding(self, image: np.ndarray) -> Optional[np.ndarray]:
        """
        Extract face embedding from image
        In production, use InsightFace or similar model
        For prototype, generate a mock embedding based on image features
        """
        try:
            # For prototype: use simple feature extraction
            # In production: use InsightFace model
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
            
            # Resize to standard size
            resized = cv2.resize(gray, (112, 112))
            
            # Normalize
            normalized = resized.astype(np.float32) / 255.0
            
            # Flatten and pad/truncate to embedding_size
            flattened = normalized.flatten()
            
            # Generate mock embedding (512 dimensions)
            # In production, use actual model inference
            if len(flattened) < self.embedding_size:
                # Pad with zeros or replicate
                embedding = np.pad(flattened, (0, self.embedding_size - len(flattened)))
            else:
                # Take first embedding_size elements
                embedding = flattened[:self.embedding_size]
            
            # Normalize to unit vector for cosine similarity
            norm = np.linalg.norm(embedding)
            if norm > 0:
                embedding = embedding / norm
            
            return embedding.astype(np.float32)
        except Exception as e:
            print(f"Error extracting embedding: {e}")
            return None
    
    def enroll_face(self, user_id: str, account_number: str, face_image_base64: str) -> Dict:
        """Enroll user's face"""
        try:
            # Preprocess image
            image = self._preprocess_image(face_image_base64)
            if image is None:
                return {"success": False, "message": "Invalid image"}
            
            # Extract embedding
            embedding = self._extract_face_embedding(image)
            if embedding is None:
                return {"success": False, "message": "Could not extract face features"}
            
            # Save to database
            embedding_list = embedding.tolist()
            biometric_id = self.bank_db.save_biometric_template(
                user_id=user_id,
                account_number=account_number,
                embedding=embedding_list
            )
            
            if biometric_id:
                # Add to FAISS index for fast matching
                # Embedding is already normalized in _extract_face_embedding
                embedding_reshaped = embedding.reshape(1, -1).astype('float32')
                self.faiss_index.add(embedding_reshaped)
                self.user_ids.append({
                    "user_id": user_id,
                    "account_number": account_number,
                    "biometric_id": biometric_id
                })
                
                return {
                    "success": True,
                    "biometric_id": biometric_id,
                    "message": "Face enrolled successfully"
                }
            else:
                return {"success": False, "message": "Failed to save template"}
        except Exception as e:
            print(f"Error enrolling face: {e}")
            import traceback
            traceback.print_exc()
            return {"success": False, "message": str(e)}
    
    def match_face(self, face_image_base64: str) -> Dict:
        """Match face against enrolled templates"""
        try:
            # Preprocess image
            image = self._preprocess_image(face_image_base64)
            if image is None:
                return {"matched": False, "message": "Invalid image"}
            
            # Extract embedding
            query_embedding = self._extract_face_embedding(image)
            if query_embedding is None:
                return {"matched": False, "message": "Could not extract face features"}
            
            # If no templates in FAISS index, try loading from database
            if self.faiss_index.ntotal == 0:
                self._load_all_templates()
            
            if self.faiss_index.ntotal == 0:
                return {"matched": False, "message": "No enrolled faces found"}
            
            # Search in FAISS index (query embedding is already normalized)
            query_reshaped = query_embedding.reshape(1, -1).astype('float32')
            k = min(5, self.faiss_index.ntotal)  # Search top 5
            distances, indices = self.faiss_index.search(query_reshaped, k)
            
            # Check if best match is above threshold
            # IndexFlatIP returns inner product (cosine similarity for normalized vectors)
            if len(distances[0]) > 0 and distances[0][0] >= self.similarity_threshold:
                best_match_idx = int(indices[0][0])
                if best_match_idx < len(self.user_ids):
                    best_match_info = self.user_ids[best_match_idx]
                    confidence = float(distances[0][0])
                    
                    return {
                        "matched": True,
                        "user_id": best_match_info["user_id"],
                        "account_number": best_match_info["account_number"],
                        "biometric_id": best_match_info["biometric_id"],
                        "confidence": confidence,
                        "message": "Face matched successfully"
                    }
            
            best_confidence = float(distances[0][0]) if len(distances[0]) > 0 else 0.0
            return {
                "matched": False,
                "confidence": best_confidence,
                "message": "Face not recognized"
            }
        except Exception as e:
            print(f"Error matching face: {e}")
            import traceback
            traceback.print_exc()
            return {"matched": False, "message": str(e)}
    
    def _load_all_templates(self):
        """Load all active biometric templates from database into FAISS"""
        try:
            # This is a simplified version - in production, implement proper loading
            # For now, templates are loaded on-demand during enrollment
            # This method can be enhanced to load from database if needed
            pass
        except Exception as e:
            print(f"Error loading templates: {e}")
