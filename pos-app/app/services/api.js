/**
 * POS API Service - Backend API calls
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
export const login = async (email, password) => {
  const response = await api.post('/auth/login', {
    email,
    password,
    user_type: 'pos',
  });
  if (response.data.token) {
    await AsyncStorage.setItem('auth_token', response.data.token);
    await AsyncStorage.setItem('user_id', response.data.user_id);
    await AsyncStorage.setItem('merchant_id', response.data.user_id);
    await AsyncStorage.setItem('user_type', 'pos');
  }
  return response.data;
};

export const logout = async () => {
  await AsyncStorage.removeItem('auth_token');
  await AsyncStorage.removeItem('user_id');
  await AsyncStorage.removeItem('merchant_id');
  await AsyncStorage.removeItem('user_type');
};

// Payment APIs
export const initiatePayment = async (merchantId, amount, paymentMode, metadata = {}) => {
  const response = await api.post('/pos/payment/initiate', {
    merchant_id: merchantId,
    amount,
    payment_mode: paymentMode,
    metadata,
  });
  return response.data;
};

export const matchBiometric = async (merchantId, amount, faceImageBase64, livenessPassed) => {
  const response = await api.post('/pos/biometric/match', {
    merchant_id: merchantId,
    amount,
    face_image_base64: faceImageBase64,
    liveness_passed: livenessPassed,
  });
  return response.data;
};

export const getPaymentModes = async () => {
  const response = await api.get('/pos/payment-modes');
  return response.data;
};

export const getPOSHistory = async (merchantId, limit = 50) => {
  const response = await api.get(`/pos/history/${merchantId}?limit=${limit}`);
  return response.data;
};

export default api;
