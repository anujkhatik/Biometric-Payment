# Bank Backend - FastAPI Server

FastAPI backend server for the Biometric Payment System, designed to run on Render.com (free tier).

## Setup

### 1. Local Development

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set environment variables
cp .env.example .env
# Edit .env with your DATABASE_URL from Neon.tech

# Run server
uvicorn main:app --reload
```

Server will be available at `http://localhost:8000`

API docs at: `http://localhost:8000/docs`

### 2. Database Setup (Neon.tech)

1. Sign up at [Neon.tech](https://neon.tech) (free tier)
2. Create a new project
3. Copy the connection string (DATABASE_URL)
4. Update `.env` file with the connection string

The database tables will be auto-created on first run.

### 3. Deploy to Render.com

1. Push code to GitHub
2. Connect repository to Render.com
3. Create a new Web Service
4. Set build command: `pip install -r requirements.txt`
5. Set start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Add environment variables:
   - `DATABASE_URL`: Your Neon.tech connection string
   - `JWT_SECRET_KEY`: A random secret key
   - `PORT`: Will be auto-set by Render

## API Endpoints

### Authentication
- `POST /auth/login` - Login (Wallet or POS)

### Wallet APIs
- `POST /wallet/kyc/upload` - Upload KYC documents
- `POST /wallet/bank/validate` - Validate bank account
- `GET /wallet/history/{user_id}` - Get transaction history

### POS APIs
- `POST /pos/payment/initiate` - Initiate payment
- `POST /pos/biometric/match` - Match biometric for payment
- `GET /pos/payment-modes` - Get available payment modes
- `GET /pos/history/{merchant_id}` - Get POS transaction history

### Biometric APIs
- `POST /biometric/enroll` - Enroll user's face
- `POST /biometric/match` - Match face biometric

### Bank APIs
- `GET /bank/balance/{account_number}` - Get account balance
- `POST /payment/initiate` - Direct payment initiation

## Default Account

The system seeds a default bank account:
- **Account Number**: `50100012345678`
- **Holder**: `Anuj Khatik`
- **Bank**: `HDFC Bank`
- **IFSC**: `HDFC0001234`
- **Balance**: `50000 INR`

## Notes

- For prototype, authentication is simplified (accepts any credentials)
- Face recognition uses mock embeddings (replace with actual InsightFace model in production)
- Payment simulations use random success rates for testing
