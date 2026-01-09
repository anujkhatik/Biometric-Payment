# Deployment Checklist

Use this checklist to ensure everything is set up correctly before deployment.

## Pre-Deployment

### Backend Setup
- [ ] Python 3.9+ installed
- [ ] Virtual environment created and activated
- [ ] All dependencies installed (`pip install -r requirements.txt`)
- [ ] `.env` file created from `.env.example`
- [ ] `DATABASE_URL` configured (Neon.tech or local)
- [ ] `JWT_SECRET_KEY` set to a secure random value
- [ ] Backend runs locally (`uvicorn main:app --reload`)
- [ ] API docs accessible at `http://localhost:8000/docs`
- [ ] All endpoints tested locally

### Database Setup
- [ ] Neon.tech account created (or local PostgreSQL)
- [ ] Database project created
- [ ] Connection string copied
- [ ] Connection tested (backend can connect)
- [ ] Tables auto-created on first run
- [ ] Default test account seeded successfully

### Wallet App Setup
- [ ] Node.js 18+ installed
- [ ] Dependencies installed (`npm install`)
- [ ] `BACKEND_URL` updated in `app/services/api.js`
- [ ] Firebase config updated (if using Firebase)
- [ ] App starts without errors (`npm start`)
- [ ] Expo Go can scan QR code
- [ ] Camera permissions work
- [ ] All screens navigate correctly

### POS App Setup
- [ ] Node.js 18+ installed
- [ ] Dependencies installed (`npm install`)
- [ ] `BACKEND_URL` updated in `app/services/api.js`
- [ ] App starts without errors (`npm start`)
- [ ] Expo Go can scan QR code
- [ ] Camera permissions work
- [ ] All screens navigate correctly
- [ ] Liveness challenge works

## Deployment to Render.com

### Backend Deployment
- [ ] Code pushed to GitHub
- [ ] Render.com account created
- [ ] New Web Service created
- [ ] GitHub repository connected
- [ ] Build command set: `pip install -r requirements.txt`
- [ ] Start command set: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- [ ] Environment variables added:
  - [ ] `DATABASE_URL` (from Neon.tech)
  - [ ] `JWT_SECRET_KEY` (secure random value)
  - [ ] `PORT` (optional, auto-set)
- [ ] Service deployed successfully
- [ ] Health check passes: `GET /health`
- [ ] API docs accessible: `https://your-app.onrender.com/docs`

### Post-Deployment Verification
- [ ] Backend URL is accessible
- [ ] All API endpoints respond
- [ ] Database connection works
- [ ] Default account seeded
- [ ] CORS configured correctly
- [ ] Wallet app can connect to backend
- [ ] POS app can connect to backend

## App Configuration Updates

### Wallet App
- [ ] `app/services/api.js` updated with Render.com URL
- [ ] Backend URL tested and accessible
- [ ] Firebase config updated (if using)

### POS App
- [ ] `app/services/api.js` updated with Render.com URL
- [ ] Backend URL tested and accessible

## Testing Checklist

### End-to-End Payment Flow
1. **Wallet App (Phone 1)**
   - [ ] Register new user
   - [ ] Login successful
   - [ ] KYC upload works
   - [ ] Bank account linked (test account)
   - [ ] Face enrollment successful
   - [ ] Dashboard shows balance (₹50,000)

2. **POS App (Phone 2)**
   - [ ] Merchant login successful
   - [ ] Enter amount works
   - [ ] Payment mode selection works
   - [ ] Face scan payment:
     - [ ] Liveness challenge works
     - [ ] Face capture successful
     - [ ] Payment processes
     - [ ] Result displayed

3. **Verification**
   - [ ] Wallet balance updated (reduced)
   - [ ] Transaction appears in wallet history
   - [ ] Transaction appears in POS history
   - [ ] Transaction ID matches
   - [ ] Amount correct

## Security Checklist

- [ ] `JWT_SECRET_KEY` is strong and random
- [ ] `.env` file is in `.gitignore`
- [ ] No secrets committed to Git
- [ ] Database credentials secure
- [ ] HTTPS enabled (automatic on Render.com)
- [ ] CORS configured appropriately
- [ ] Error messages don't expose sensitive info

## Performance Checklist

- [ ] Backend responds within 2 seconds
- [ ] Database queries optimized
- [ ] Images compressed before upload
- [ ] API calls batched where possible
- [ ] Loading states implemented in apps
- [ ] Error handling implemented

## Documentation

- [ ] README.md updated
- [ ] SETUP_GUIDE.md reviewed
- [ ] API documentation accessible
- [ ] Code comments added
- [ ] Known issues documented

## Known Limitations (Prototype)

- [ ] Users aware of simplified authentication
- [ ] Users aware of mock biometric matching
- [ ] Users aware of simulated payment modes
- [ ] Users aware of behavioral liveness simulation

## Production Readiness (Future)

### Not Included in Prototype:
- [ ] Real InsightFace model integration
- [ ] ML-based liveness detection
- [ ] Actual payment gateway integration
- [ ] Proper authentication system
- [ ] Comprehensive error logging
- [ ] Monitoring and alerts
- [ ] Backup systems
- [ ] Load testing
- [ ] Security audit

## Final Verification

- [ ] All checklist items completed
- [ ] System tested end-to-end
- [ ] Documentation complete
- [ ] Team briefed on system
- [ ] Demo prepared (if needed)

## Deployment Sign-Off

**Date**: _______________

**Deployed By**: _______________

**Backend URL**: _______________

**Database**: _______________

**Status**: ☐ Ready for Demo ☐ Ready for Testing ☐ Ready for Production

---

**Notes**:
- Keep this checklist updated as you deploy
- Mark items as you complete them
- Document any issues encountered
