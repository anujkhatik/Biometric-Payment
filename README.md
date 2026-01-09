# Biometric Payment System - Expo Go Implementation

A complete biometric payment system with Wallet App, POS App, and Bank Backend using Expo Go, Firebase, and free hosting infrastructure.

## System Architecture

- **Wallet App** (Expo Go) - User wallet application on Phone A
- **POS App** (Expo Go) - Merchant POS application on Phone B
- **Bank Backend** (FastAPI) - Hosted on Render.com
- **Databases**: Firebase Firestore (Wallet), Neon Postgres (Bank), SQLite/Firestore (POS)

## Quick Start

### Prerequisites
- Node.js 18+
- Python 3.9+
- Expo CLI (`npm install -g expo-cli`)
- Firebase account
- Neon.tech account (free tier)
- Render.com account (free tier)

### Setup Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
# Configure .env file (see backend/.env.example)
uvicorn main:app --reload
```

### Setup Wallet App

```bash
cd wallet-app
npm install
# Configure firebase config (see wallet-app/firebase/config.js.example)
npx expo start
```

### Setup POS App

```bash
cd pos-app
npm install
# Configure firebase config (see pos-app/firebase/config.js.example)
npx expo start
```

## Project Structure

```
biometric-payment-system/
├── backend/           # FastAPI backend server
├── wallet-app/        # Expo Wallet App
├── pos-app/           # Expo POS App
└── README.md          # This file
```

## Key Features

- Face biometric enrollment and matching
- Behavioral liveness detection (blink/turn head)
- Multiple payment modes: Face Scan, UPI, Card, NetBanking
- Three-database architecture
- Free hosting ready (Render + Neon + Firebase)

## Documentation

See individual README files in each directory for detailed setup instructions.
