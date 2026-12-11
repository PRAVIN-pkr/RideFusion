# RideFusion 🚕

**Live Demo:** [ride-fusion.vercel.app](https://ride-fusion.vercel.app/)

RideFusion is a smart ride-comparison web application that brings multiple ride-hailing platforms (**Uber**, **Ola**, and **Rapido**) into one place. It helps users compare fares, travel distance, estimated arrival time (ETA), and available vehicle options (**Bike**, **Auto**, **EV**, **Car**).

## ✨ Features
- **Mobile OTP Authentication:** Sign up or log in with a 10-digit mobile number and 4-digit OTP.
- **Multi-Platform Fare Comparison:** Compare prices and ETAs across Rapido, Ola, and Uber side by side.
- **Payment Options:** Choose between UPI, Card, or Cash before confirming a ride.
- **Profile & Booking History:** View past bookings with route, provider, payment method, and fare details.

## 🛠️ Tech Stack
- **Frontend:** React, Vite, Lucide Icons, CSS3
- **Backend:** Python, Flask, Flask-CORS, Gunicorn

## 🚀 Run Locally

### 1. Backend
```bash
cd backend
pip install -r requirements.txt
python app.py
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

## 🌐 Deployment
- **Backend:** Deploy `backend/` on **Render** (`gunicorn app:app`).
- **Frontend:** Deploy `frontend/` on **Vercel** with `VITE_API_URL` set to your Render backend URL.
