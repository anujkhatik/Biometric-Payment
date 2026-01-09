/**
 * Firebase Configuration
 * Replace with your Firebase project credentials
 * 
 * NOTE: For Expo Go, Firebase Web SDK is used.
 * Install: npm install firebase
 * 
 * Get your config from: Firebase Console > Project Settings > General > Your apps > Web app
 */

// For Expo Go, Firebase Web SDK is used
// If using Firebase, uncomment and configure:
/*
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Replace with your Firebase config
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
*/

// For prototype without Firebase, export mock functions
export const auth = {
  // Mock auth functions if not using Firebase
};

export const db = {
  // Mock Firestore functions if not using Firebase
};

export const storage = {
  // Mock Storage functions if not using Firebase
};

export default {};
