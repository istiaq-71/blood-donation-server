# Blood Donation Application - Server

## Overview
Backend server for the Blood Donation Application built with Node.js, Express.js, and MongoDB.

## Features
- User authentication with Firebase and JWT
- Role-based access control (Admin, Donor, Volunteer)
- Donation request management
- User management (block/unblock, role assignment)
- Funding system with Stripe payment integration
- Statistics dashboard
- RESTful API endpoints

## Tech Stack
- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT (JSON Web Tokens)
- Stripe (Payment processing)
- Firebase (Authentication)

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory with the following variables:
```
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key_here
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
FIREBASE_API_KEY=your_firebase_api_key
FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
FIREBASE_PROJECT_ID=your_firebase_project_id
CORS_ORIGIN=http://localhost:3000
```

3. Start the server:
```bash
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/:id` - Get single user
- `PUT /api/users/profile` - Update user profile
- `PATCH /api/users/:id/status` - Block/Unblock user (Admin only)
- `PATCH /api/users/:id/role` - Update user role (Admin only)

### Donation Requests
- `POST /api/donation-requests` - Create donation request
- `GET /api/donation-requests` - Get all donation requests
- `GET /api/donation-requests/:id` - Get single donation request
- `PUT /api/donation-requests/:id` - Update donation request
- `POST /api/donation-requests/:id/donate` - Confirm donation
- `PATCH /api/donation-requests/:id/status` - Update donation status
- `DELETE /api/donation-requests/:id` - Delete donation request

### Funding
- `POST /api/funding/create-payment-intent` - Create Stripe payment intent
- `POST /api/funding/confirm` - Confirm payment and save funding
- `GET /api/funding` - Get all funding records

### Statistics
- `GET /api/stats/dashboard` - Get dashboard statistics (Admin/Volunteer)

## Environment Variables
All sensitive credentials are stored in environment variables for security.

## Deployment
Ensure CORS is properly configured for your production domain.

