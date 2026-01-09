# Wallet App - Expo Go

Expo Go-based wallet application for the Biometric Payment System.

## Setup

### Prerequisites
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (iOS/Android)

### Installation

```bash
cd wallet-app
npm install
```

### Configuration

1. **Firebase Setup** (Optional for prototype):
   - Create a Firebase project at [Firebase Console](https://console.firebase.google.com)
   - Copy your Firebase config
   - Update `firebase/config.js` with your credentials

2. **Backend URL**:
   - Update `app/services/api.js` with your Render.com backend URL
   - For local development, use `http://localhost:8000`
   - For production, use your Render.com URL: `https://your-backend.onrender.com`

### Run

```bash
npm start
# or
npx expo start
```

Scan the QR code with Expo Go app on your phone.

## Features

- ✅ User registration and login
- ✅ KYC document upload
- ✅ Face biometric enrollment
- ✅ Bank account linking
- ✅ Wallet balance display
- ✅ QR code scanning for payments
- ✅ Transaction history
- ✅ Profile management

## Default Test Account

For testing, use these credentials with the backend:
- Account Number: `50100012345678`
- IFSC: `HDFC0001234`
- Holder: `Anuj Khatik`

## Project Structure

```
wallet-app/
├── app/
│   ├── screens/         # Screen components
│   ├── services/        # API services
│   └── state/          # State management (AuthContext)
├── firebase/           # Firebase configuration
├── App.js              # Main app entry
└── package.json        # Dependencies
```

## Notes

- Uses Expo Go (no native modules)
- Firebase Web SDK for Expo compatibility
- All biometric processing happens on backend
- Works with Expo Go app (no build required)
