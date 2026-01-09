/**
 * API Service - Backend API calls
 * Replace BACKEND_URL with your Render.com backend URL
 */

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BACKEND_URL = __DEV__ 
  ? 'http://localhost:8000'  // Local development
  : 'https://your-backend.onrender.com';  // Render.com URL

const api = axios.create({
  baseURL: BACKEND_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const login = async (email, password, userType = 'wallet') => {
  const response = await api.post('/auth/login', {
    email,
    password,
    user_type: userType,
  });
  if (response.data.token) {
    await AsyncStorage.setItem('auth_token', response.data.token);
    await AsyncStorage.setItem('user_id', response.data.user_id);
    await AsyncStorage.setItem('user_type', response.data.user_type);
  }
  return response.data;
};

export const logout = async () => {
  await AsyncStorage.removeItem('auth_token');
  await AsyncStorage.removeItem('user_id');
  await AsyncStorage.removeItem('user_type');
};

// Wallet APIs
export const uploadKYC = async (fileUri, userId, kycType = 'identity') => {
  const formData = new FormData();
  formData.append('file', {
    uri: fileUri,
    type: 'image/jpeg',
    name: 'kyc.jpg',
  });
  formData.append('user_id', userId);
  formData.append('kyc_type', kycType);

  const response = await api.post('/wallet/kyc/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const validateBankAccount = async (accountNumber, ifsc, accountHolder) => {
  const response = await api.post('/wallet/bank/validate', {
    account_number: accountNumber,
    ifsc,
    account_holder: accountHolder,
  });
  return response.data;
};

export const getWalletHistory = async (userId, limit = 50) => {
  const response = await api.get(`/wallet/history/${userId}?limit=${limit}`);
  return response.data;
};

export const getBalance = async (accountNumber) => {
  const response = await api.get(`/bank/balance/${accountNumber}`);
  return response.data;
};

// Biometric APIs
export const enrollFace = async (userId, accountNumber, faceImageBase64) => {
  const response = await api.post('/biometric/enroll', {
    user_id: userId,
    account_number: accountNumber,
    face_image_base64: faceImageBase64,
  });
  return response.data;
};

// Payment APIs
export const processUPIPayment = async (merchantId, amount, upiId, pin) => {
  const response = await api.post('/pos/payment/initiate', {
    merchant_id: merchantId,
    amount,
    payment_mode: 'upi',
    metadata: {
      upi_id: upiId,
      pin,
    },
  });
  return response.data;
};

export default api;
