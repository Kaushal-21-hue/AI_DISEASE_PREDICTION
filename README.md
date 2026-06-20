# AI Disease Prediction Platform

A production-ready AI healthcare platform built with:

- Frontend: React.js + Vite
- Backend: Node.js + Express.js + MongoDB
- Machine Learning: Python + Scikit-Learn
- PDF Reporting: PDFKit
- Email Service: Nodemailer
- Authentication: JWT + Bcrypt

## Project Structure

- `Backend/`
  - `server.js` - main Express server
  - `Config/db.js` - MongoDB connection
  - `controllers/` - API controllers
  - `models/` - Mongoose schemas
  - `routes/` - Express routes
  - `services/` - business and ML service logic
  - `middleware/` - auth middleware
  - `utils/` - shared helpers

- `Frontend/`
  - `src/` - React source code
  - `src/components/` - reusable UI components
  - `src/pages/` - page views
  - `src/context/` - auth context provider
  - `src/services/` - API and auth utilities

- `ml-model/`
  - `api/` - Python Flask ML prediction service
  - `training/` - model training scripts
  - `datasets/` - raw CSV training data
  - `models/` - serialized model files

## Features

- Disease prediction with confidence score
- Risk analysis and colored risk indicators
- Doctor recommendation engine
- PDF medical report download endpoint
- Prediction history persistence in MongoDB
- User authentication with JWT and role support
- Forgot / reset password flows
- Analytics dashboard hooks
- Symptom-based recommendation flow
- Email report delivery support

## Setup Guide

### Prerequisites

- Node.js 18+ and npm
- Python 3.9+
- MongoDB (local or Atlas)
- Git

### Quick Start (All Services)

Run all three services in separate terminals:

**Terminal 1 - Backend:**
```bash
cd Backend
npm install
npm start
# Runs on http://localhost:5000
```

**Terminal 2 - Frontend:**
```bash
cd Frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

**Terminal 3 - ML Service:**
```bash
cd ml-model/api
python -m venv .venv
# On Windows:
.\.venv\Scripts\activate
# On macOS/Linux:
source .venv/bin/activate

pip install flask flask-cors numpy pandas scikit-learn
python app.py
# Runs on http://localhost:8000
```

### 1. Backend Setup (Detailed)

```bash
cd Backend
npm install
```

Create `.env` file in `Backend/`:

```env
PORT=5000
MONGO_URI=mongodb+srv://user:password@cluster.mongodb.net/disease_prediction
JWT_SECRET=your-super-secret-jwt-key-min-32-characters
ML_API_URL=http://localhost:8000
USE_MOCK_ML=true
NODE_ENV=development
CLIENT_URL=http://localhost:5173
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_SECURE=false
EMAIL_FROM=your-email@gmail.com
```

Start:
```bash
npm start
```

### 2. Frontend Setup (Detailed)

```bash
cd Frontend
npm install
```

Create `.env` file in `Frontend/`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### 3. ML Service Setup (Detailed)

Navigate to the API directory:
```bash
cd ml-model/api
```

Create and activate virtual environment:

**Windows:**
```bash
python -m venv .venv
.\.venv\Scripts\activate
```

**macOS/Linux:**
```bash
python3 -m venv .venv
source .venv/bin/activate
```

Install dependencies:
```bash
pip install flask flask-cors numpy pandas scikit-learn
```

Run the service:
```bash
python app.py
```

The ML API runs on `http://localhost:8000`

### 4. Train ML Models (Optional)

To retrain the models with your own data:

**From ml-model root directory:**
```bash
cd ml-model
python training/train_diabetes.py
python training/train_heart.py
python training/train_cancer.py
```

**Or from training directory:**
```bash
cd ml-model/training
python train_diabetes.py
python train_heart.py
python train_cancer.py
```

Trained models will be saved in `ml-model/models/`

**Requirements:**
- Datasets must exist in `ml-model/datasets/`:
  - `diabetes.csv`
  - `heart.csv`
  - `cancer.csv`
- Install dependencies: `pip install pandas scikit-learn`

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a user
- `POST /api/auth/login` - Login and receive JWT token
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password with token

### Prediction

- `POST /api/predict` - Create a new prediction

### History

- `GET /api/history` - Get prediction history for user
- `GET /api/history/:id` - Get a specific history record
- `DELETE /api/history/:id` - Delete a history record
- `GET /api/history/stats` - Retrieve prediction statistics

### Doctor Recommendations

- `GET /api/doctors?disease=<name>` - Get recommended specialists

### Reports

- `GET /api/report/:predictionId` - Download PDF medical report

## Troubleshooting

### Backend Issues

**Error: Cannot find module**
```bash
cd Backend
npm install
```

**MongoDB connection failed**
- Verify `MONGO_URI` in `.env` is correct
- Ensure MongoDB Atlas allows your IP
- Test connection: check network access in MongoDB Atlas

**ML service error**
- Backend falls back to mock predictions when ML unavailable
- Set `USE_MOCK_ML=true` to test without Python service

### Frontend Issues

**Cannot connect to backend**
- Verify backend runs on `http://localhost:5000`
- Check `VITE_API_URL` matches backend URL
- Clear cache: Ctrl+Shift+Del, then reload

**Styling not loading**
```bash
cd Frontend
npm install
npm run dev
```

### ML Service Issues

**Module not found**
```bash
pip install flask flask-cors numpy pandas scikit-learn
```

**Models missing**
- Train models: `python ml-model/training/train_*.py`
- Verify files in `ml-model/models/`:
  - `diabetes_model.pkl`
  - `heart_model.pkl`
  - `cancer_model.pkl`

## Testing the Platform

1. **Register**: `http://localhost:5173/register`
2. **Login**: `http://localhost:5173/login`
3. **Predict**: `http://localhost:5173/prediction`
4. **View History**: `http://localhost:5173/history`
5. **Download Report**: Click report link in history

## Architecture Overview

```
AI Healthcare Platform
├── Frontend (React + Vite)
│   ├── Authentication flows
│   ├── Prediction form & results
│   ├── History & reports
│   └── User dashboard
│
├── Backend (Node.js + Express)
│   ├── JWT auth & user management
│   ├── Prediction API
│   ├── History & reporting
│   ├── Email & PDF generation
│   └── ML service integration
│
├── ML Service (Python + Flask)
│   ├── Model loading & predictions
│   ├── Confidence scoring
│   └── Risk analysis
│
└── Database (MongoDB)
    ├── Users
    ├── Predictions
    └── Reports
```

## Deployment

### Frontend (Vercel)

```bash
cd Frontend
npm run build
# Deploy the dist/ folder to Vercel
# Set environment variable: VITE_API_URL=<backend-url>/api
```

### Backend (Render or Similar)

```bash
# Create new Node.js service on Render
# Connect GitHub repo or upload files
# Set environment variables:
# - MONGO_URI
# - JWT_SECRET
# - CLIENT_URL
# - ML_API_URL
# - SMTP credentials
```

### ML Service (Render or PythonAnywhere)

```bash
# Deploy ml-model/api to Python host
# Set Flask environment variables
# Update Backend ML_API_URL to point to deployed service
```

### Database (MongoDB Atlas)

- Create cluster on MongoDB Atlas
- Add IP whitelist for all cloud services
- Use generated connection string in Backend `.env`

## Key Features Implemented

✅ User authentication (JWT + Bcrypt)
✅ Disease prediction with confidence scores
✅ Risk level analysis (Low/Medium/High)
✅ Doctor recommendation engine
✅ PDF report generation
✅ Prediction history tracking
✅ Email integration support
✅ Role-based user system (User/Doctor/Admin)
✅ Password reset flow
✅ Mock ML fallback

## Future Enhancements

- [ ] SHAP explainability for predictions
- [ ] Real-time appointment booking system
- [ ] Nearby hospital search integration
- [ ] Multi-language support (i18n)
- [ ] Mobile app (React Native)
- [ ] Admin dashboard for analytics
- [ ] Doctor portal for patient management
- [ ] Voice input for symptom reporting
- [ ] Real-time chat support
- [ ] Health tips recommendation engine

## Security Notes

- Never commit `.env` files to version control
- Use strong JWT_SECRET (min 32 characters)
- Enable HTTPS in production
- Set secure MongoDB Atlas IP whitelist
- Use app-specific passwords for email services
- Implement rate limiting on auth endpoints
- Validate all user inputs on backend

## Support & Contributing

Found an issue? Have suggestions? Please create an issue in the repository with:
- Description of the problem
- Steps to reproduce
- Expected vs actual behavior
- Screenshots if applicable

For contributions, please follow the existing code style and add tests for new features.
