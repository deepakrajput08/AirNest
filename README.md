# Airnest — Airbnb-style stay booking app

Airnest is a full-stack accommodation listing and booking application built on the existing MERN codebase.

## Stack
- Frontend: React 19, Vite, React Router, Context API, Axios, Tailwind CSS, React Icons
- Backend: Node.js (ES modules), Express 5, MongoDB/Mongoose, JWT in HTTP-only cookies
- Image storage: Cloudinary

## Features
- Signup, login, logout and persistent cookie-based sessions
- Protected routes with redirect-back-after-login behavior
- Guest/host account roles and listing ownership authorization
- Create and manage listings with three uploaded photos
- Listing detail page, photo gallery and host information
- Destination, category, guest capacity, price and date-range filters
- Sort by newest, oldest and price
- Date-based booking with server-side overlap validation
- Booking history and cancellation before check-in
- Profile editing and optional password change
- Responsive home, authentication and account pages

## Project structure
```text
Airbnb/
  backend/
    config/ controllers/ middleware/ model/ routes/
    index.js
  frontend/
    src/components/ src/context/ src/pages/
```

## Setup

### 1. Backend
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and fill in your own values:

```env
PORT=8000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>
JWT_SECRET=use-a-long-random-secret
CORS_ORIGIN=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
CLOUDINARY_FOLDER=airbnb-listings
```

Start the API:
```bash
npm run dev
```
Health check: `http://localhost:8000/api/health`

### 2. Frontend
```bash
cd frontend
npm install
```
Copy `.env.example` to `.env`:
```env
VITE_API_URL=http://localhost:8000
```
Start Vite:
```bash
npm run dev
```
Open `http://localhost:5173`.

## Main API routes

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/signup` | Public | Create account |
| POST | `/api/auth/login` | Public | Login |
| POST | `/api/auth/logout` | Public | Clear session cookie |
| GET | `/api/user/currentuser` | Authenticated | Current user |
| PATCH | `/api/user/profile` | Authenticated | Update profile/password |
| GET | `/api/listing` | Public | Search/filter listings |
| GET | `/api/listing/:listingId` | Public | Listing detail |
| POST | `/api/listing` | Authenticated | Create listing |
| GET | `/api/listing/mine` | Authenticated | Host listings |
| PATCH | `/api/listing/:listingId` | Listing owner | Update listing |
| DELETE | `/api/listing/:listingId` | Listing owner | Delete listing (blocked while confirmed future bookings exist) |
| POST | `/api/booking` | Authenticated | Create booking |
| GET | `/api/booking/my-bookings` | Authenticated | Guest booking history |
| GET | `/api/booking/host-bookings` | Authenticated host | Reservations for owned listings |
| GET | `/api/booking/:bookingId` | Booking guest/host | Booking details |
| PATCH | `/api/booking/:bookingId/cancel` | Booking guest | Cancel before check-in |

## Important notes
- The `.env` file is intentionally not included. Never commit real credentials.
- Configure MongoDB and Cloudinary before testing signup, listing uploads or bookings.
- Booking prices are calculated by the API from the listing's nightly rate. A payment gateway is not connected; reservations are recorded in MongoDB without collecting payment.
- For production deployment, use HTTPS, a strong unique JWT secret, correct CORS origins, and secure cookie settings.
- The booking API checks overlapping confirmed date ranges. For high-concurrency production booking, consider MongoDB transactions/locking and payment-provider webhooks.
