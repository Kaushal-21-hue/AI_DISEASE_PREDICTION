# AI Disease Prediction Platform

A full-stack healthcare application for predicting diseases using AI, with secure authentication, prediction history, reports, and doctor recommendations.

## Overview

This project combines:
- Frontend: React + Vite + React Router
- Backend: Node.js + Express + MongoDB + Mongoose
- Authentication: JWT + bcrypt + protected routes
- AI Service: Python + Flask + scikit-learn
- Reporting: PDF generation and download support

## Key Features

- Secure register/login/logout flow
- Protected dashboard, profile, settings, and notifications routes
- AI-based disease prediction with confidence scores
- Risk analysis and health recommendations
- Prediction history and report download
- Responsive, modern UI
- Appointment and doctor recommendation support

## Project Structure

- Backend/
  - server.js
  - controllers/
  - middleware/
  - models/
  - routes/
  - services/
  - Config/
- Frontend/
  - src/components/
  - src/context/
  - src/pages/
  - src/services/
- ml-model/
  - api/
  - training/
  - datasets/
  - models/

## Prerequisites

- Node.js 18+
- npm
- Python 3.9+
- MongoDB (local or MongoDB Atlas)

## Backend Setup

```bash
cd Backend
npm install
```

Create a .env file inside Backend/:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/disease_prediction
JWT_SECRET=your-super-secret-key
CLIENT_URL=http://localhost:5173
ML_API_URL=http://localhost:8000
USE_MOCK_ML=true
NODE_ENV=development
```

Start the backend:

```bash
npm start
```

The API will run on http://localhost:5000.

## Frontend Setup

```bash
cd Frontend
npm install
```

Create a .env file inside Frontend/:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open http://localhost:5173.

## ML Service Setup

```bash
cd ml-model/api
python -m venv .venv
```

On Windows:

```bash
.\.venv\Scripts\activate
```

On macOS/Linux:

```bash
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

The ML API runs on http://localhost:8000.

## Authentication Flow

The app now supports:
1. Register a new account
2. Automatic redirect to login after successful registration
3. Login with JWT-based authentication
4. Persistent login on refresh using localStorage
5. Protected routes for authenticated users
6. Logout that clears session state and returns to login

## API Endpoints

### Auth
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/profile
- PUT /api/auth/profile
- POST /api/auth/forgot-password
- POST /api/auth/reset-password

### Prediction
- POST /api/predict
- GET /api/history
- GET /api/history/:id
- DELETE /api/history/:id
- GET /api/history/stats

### Reports
- GET /api/report/:predictionId

## Usage

1. Open the app at http://localhost:5173
2. Register a new account
3. Log in to access the dashboard
4. Use the prediction page to generate results
5. Download reports and view history

## Notes

- If the ML service is unavailable, the backend can fall back to mock prediction behavior when configured.
- Do not commit .env files to version control.
- For production, use strong secrets and HTTPS.

## Contribution

Pull requests and improvements are welcome. Please keep the codebase clean and document new features clearly.
