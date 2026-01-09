# POS App - Expo Go

Expo Go-based POS (Point of Sale) application for merchants to accept biometric payments.

## Setup

### Prerequisites
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (iOS/Android)

### Installation

```bash
cd pos-app
npm install
```

### Configuration

1. **Backend URL**:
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

- ✅ Merchant login
- ✅ Payment amount entry
- ✅ Multiple payment modes:
  - Face Scan (with behavioral liveness)
  - Palm Vein (stub)
  - UPI (simulated)
  - Card (simulated)
  - Net Banking (simulated)
- ✅ Behavioral liveness challenges:
  - Blink detection
  - Head turn detection
- ✅ Payment result display
- ✅ Transaction history

## Payment Flow

1. **Enter Amount** → Enter payment amount
2. **Select Payment Mode** → Choose payment method
3. **For Face Scan**:
   - Liveness Challenge (blink twice, turn head)
   - Face capture
   - Biometric matching on backend
   - Payment processing
4. **Result** → Success/Failure display

## Behavioral Liveness

The app implements behavioral challenges to ensure liveness:
- **Blink Challenge**: User must blink twice (simulated via button for prototype)
- **Head Turn Challenge**: User must turn head left then right (simulated for prototype)

**Note**: In production, use actual ML models (TensorFlow.js, MediaPipe) for real blink and head pose detection.

## Default Test Credentials

- Email: `merchant@pos.com`
- Password: `password`

(Backend accepts any credentials for prototype)

## Project Structure

```
pos-app/
├── app/
│   ├── screens/         # Screen components
│   ├── services/        # API services
│   └── state/          # State management (AuthContext)
├── App.js              # Main app entry
└── package.json        # Dependencies
```

## Notes

- Uses Expo Go (no native modules)
- Behavioral liveness uses simplified detection for prototype
- All biometric matching happens on backend
- Payment simulations use random success rates for testing
