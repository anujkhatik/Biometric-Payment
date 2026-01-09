# Quick Start Guide

Get the system running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- Python 3.9+ installed
- Two phones with Expo Go app installed

## Step 1: Setup Backend (2 minutes)

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# Mac/Linux
source venv/bin/activate

pip install -r requirements.txt

# Create .env file (see backend/.env.example)
# For quick testing, use SQLite instead of Neon:
# DATABASE_URL=sqlite:///./test.db

uvicorn main:app --reload
```

Backend runs at: `http://localhost:8000`

## Step 2: Setup Wallet App (1 minute)

```bash
cd wallet-app
npm install

# Update app/services/api.js:
# const BACKEND_URL = 'http://YOUR_COMPUTER_IP:8000';
# (Get your IP: ipconfig on Windows, ifconfig on Mac/Linux)

npm start
```

Scan QR code with Expo Go on Phone 1.

## Step 3: Setup POS App (1 minute)

```bash
cd pos-app
npm install

# Update app/services/api.js with same BACKEND_URL

npm start
```

Scan QR code with Expo Go on Phone 2.

## Step 4: Test Payment Flow

### Wallet App (Phone 1):
1. Register/Login (any email/password)
2. Link Bank: `50100012345678`, IFSC: `HDFC0001234`, Name: `Anuj Khatik`
3. Enroll Face (take a selfie)

### POS App (Phone 2):
1. Login (any email/password)
2. New Payment → Enter ₹100
3. Select "Face Scan"
4. Complete liveness (tap buttons to simulate)
5. View result

### Check Wallet:
- Balance should update
- Transaction appears in history

## Troubleshooting

**Can't connect to backend?**
- Make sure phone and computer are on same WiFi
- Check firewall allows port 8000
- Try `http://localhost:8000` if testing on same device

**Database errors?**
- For quick testing, use SQLite: `DATABASE_URL=sqlite:///./test.db`
- Or sign up for free Neon.tech account (5 minutes)

**Expo issues?**
- Clear cache: `npx expo start -c`
- Reinstall Expo Go app

## Next Steps

- Deploy backend to Render.com (free)
- Use Neon.tech database (free)
- See SETUP_GUIDE.md for production setup

## Notes

- Default test account balance: ₹50,000
- All authentication is simplified for prototype
- Face recognition uses mock embeddings (replace with real model for production)
