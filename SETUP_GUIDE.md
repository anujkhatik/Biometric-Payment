# Complete Setup Guide - Biometric Payment System

This guide will walk you through setting up the entire system from scratch.

## Prerequisites

1. **Node.js 18+** - [Download](https://nodejs.org/)
2. **Python 3.9+** - [Download](https://www.python.org/downloads/)
3. **Git** - [Download](https://git-scm.com/downloads)
4. **Expo Go App** - Install on your phone:
   - [iOS App Store](https://apps.apple.com/app/expo-go/id982107779)
   - [Google Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)
5. **Free Accounts**:
   - [Neon.tech](https://neon.tech) - Free PostgreSQL database
   - [Render.com](https://render.com) - Free backend hosting
   - [Firebase](https://firebase.google.com) - Free (optional, for production)

## Step 1: Database Setup (Neon.tech)

1. Go to [Neon.tech](https://neon.tech) and sign up (free)
2. Create a new project
3. Copy the connection string (DATABASE_URL)
   - Format: `postgresql://user:password@host.neon.tech:5432/dbname?sslmode=require`
4. Save this for Step 3

## Step 2: Backend Setup (Local Development)

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
# Copy the template and update DATABASE_URL
# On Windows (PowerShell):
copy .env.example .env
# On Mac/Linux:
cp .env.example .env

# Edit .env file with your DATABASE_URL from Step 1
# DATABASE_URL=postgresql://user:password@host.neon.tech:5432/dbname?sslmode=require
# JWT_SECRET_KEY=your-random-secret-key-here

# Run the backend
uvicorn main:app --reload
```

Backend will be available at `http://localhost:8000`
API docs at: `http://localhost:8000/docs`

## Step 3: Backend Deployment (Render.com)

1. Push your code to GitHub
2. Go to [Render.com](https://render.com) and sign up
3. Click "New +" → "Web Service"
4. Connect your GitHub repository
5. Configure:
   - **Name**: `biometric-payment-backend`
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Add Environment Variables:
   - `DATABASE_URL`: Your Neon.tech connection string
   - `JWT_SECRET_KEY`: A random secret (generate one)
   - `PORT`: `8000` (or leave blank, Render sets it automatically)
7. Click "Create Web Service"
8. Wait for deployment (5-10 minutes)
9. Copy your service URL (e.g., `https://your-app.onrender.com`)

## Step 4: Wallet App Setup

```bash
# Navigate to wallet-app directory
cd wallet-app

# Install dependencies
npm install

# Update backend URL
# Edit app/services/api.js
# Replace BACKEND_URL with your Render.com URL:
# const BACKEND_URL = 'https://your-app.onrender.com';

# Optional: Configure Firebase (if using)
# Edit firebase/config.js with your Firebase credentials

# Start Expo
npm start
# or
npx expo start
```

1. Open Expo Go app on your phone
2. Scan the QR code displayed in terminal
3. Wait for app to load

## Step 5: POS App Setup

```bash
# Navigate to pos-app directory
cd pos-app

# Install dependencies
npm install

# Update backend URL
# Edit app/services/api.js
# Replace BACKEND_URL with your Render.com URL:
# const BACKEND_URL = 'https://your-app.onrender.com';

# Start Expo
npm start
# or
npx expo start
```

1. Open Expo Go app on a different phone (or same phone with different Expo account)
2. Scan the QR code
3. Wait for app to load

## Step 6: Testing the System

### Test Flow 1: Wallet Setup

1. **Wallet App**:
   - Register/Login (any email/password works for prototype)
   - Complete KYC (upload any images)
   - Link Bank Account:
     - Account Number: `50100012345678`
     - IFSC: `HDFC0001234`
     - Holder: `Anuj Khatik`
   - Enroll Face (capture face photo)

### Test Flow 2: POS Payment

1. **POS App**:
   - Login (any email/password)
   - Tap "New Payment"
   - Enter amount (e.g., ₹100)
   - Select "Face Scan"
   - Complete liveness challenge:
     - Tap "Simulate Blink" twice
     - Tap "Simulate Head Turn"
   - Wait for face matching and payment processing
   - View result (success/failure)

2. **Check Wallet**:
   - Open Wallet App
   - Check balance (should be reduced)
   - View transaction history

## Default Test Account

The system includes a hardcoded test account:
- **Account Number**: `50100012345678`
- **Holder Name**: `Anuj Khatik`
- **Bank**: `HDFC Bank`
- **IFSC**: `HDFC0001234`
- **Initial Balance**: `₹50,000`

## Troubleshooting

### Backend Issues

**Database Connection Error**:
- Verify DATABASE_URL in .env file
- Check Neon.tech database is active
- Ensure SSL mode is `require` in connection string

**Port Already in Use**:
- Change port: `uvicorn main:app --reload --port 8001`
- Update BACKEND_URL in apps accordingly

### Expo App Issues

**Metro Bundler Errors**:
```bash
# Clear cache
npx expo start -c
```

**Camera Permission Denied**:
- Check phone settings
- Reinstall Expo Go app
- Grant camera permissions manually

**Backend Connection Failed**:
- Verify BACKEND_URL in `app/services/api.js`
- Check backend is running (visit URL in browser)
- For local development, ensure phone and computer are on same network

### Render.com Deployment Issues

**Build Fails**:
- Check `requirements.txt` for errors
- Verify Python version compatibility
- Check build logs in Render dashboard

**Service Not Starting**:
- Verify start command is correct
- Check environment variables are set
- Review logs in Render dashboard

## Production Notes

1. **Security**:
   - Change JWT_SECRET_KEY to a strong random value
   - Enable HTTPS (automatic on Render.com)
   - Implement proper authentication (currently simplified for prototype)

2. **Firebase** (Optional):
   - Create Firebase project
   - Enable Authentication, Firestore, Storage
   - Update config files with credentials

3. **Face Recognition**:
   - Replace mock embeddings with actual InsightFace model
   - Use production-quality face detection
   - Implement proper liveness detection with ML models

4. **Database**:
   - Upgrade Neon.tech plan if needed
   - Implement proper backups
   - Monitor database performance

## Next Steps

- Implement real biometric matching with InsightFace
- Add actual UPI/Card payment gateway integration
- Implement palm vein recognition
- Add real-time notifications
- Improve UI/UX design
- Add unit and integration tests
- Implement proper error handling and logging

## Support

For issues or questions:
1. Check this guide and README files
2. Review code comments
3. Check backend API docs at `/docs` endpoint
4. Review Render.com and Neon.tech documentation

## Architecture Overview

```
┌─────────────┐         ┌─────────────┐
│ Wallet App  │         │  POS App    │
│  (Expo Go)  │         │  (Expo Go)  │
└──────┬──────┘         └──────┬──────┘
       │                       │
       │ HTTPS                 │ HTTPS
       │                       │
       └───────────┬───────────┘
                   │
            ┌──────▼──────┐
            │   Backend   │
            │  (FastAPI)  │
            │ (Render.com)│
            └──────┬──────┘
                   │
         ┌─────────┴─────────┐
         │                   │
    ┌────▼────┐        ┌────▼────┐
    │  Neon   │        │ Firebase│
    │ Postgres│        │(Optional)│
    │   DB    │        │ Firestore│
    └─────────┘        └─────────┘
```

## Free Tier Limits

- **Render.com**: 750 hours/month (enough for 24/7 single service)
- **Neon.tech**: 0.5 GB storage, limited compute
- **Firebase**: Generous free tier (50K reads/day, 20K writes/day)

For production, consider upgrading plans.
