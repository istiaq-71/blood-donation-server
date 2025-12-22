const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection
if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI is not configured');
} else {
  mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log('MongoDB connected successfully'))
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    console.error('MongoDB URI:', process.env.MONGODB_URI ? 'Set' : 'Not set');
  });
}

// Routes
app.use('/api/auth', require('../routes/auth'));
app.use('/api/users', require('../routes/users'));
app.use('/api/donation-requests', require('../routes/donationRequests'));
app.use('/api/funding', require('../routes/funding'));
app.use('/api/stats', require('../routes/stats'));
app.use('/api/notifications', require('../routes/notifications'));
app.use('/api/contact-messages', require('../routes/contactMessages'));

// Root route
app.get('/', (req, res) => {
  res.json({ 
    success: true,
    message: 'Blood Donation API Server is running',
    timestamp: new Date().toISOString(),
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      donationRequests: '/api/donation-requests',
      funding: '/api/funding',
      stats: '/api/stats',
      notifications: '/api/notifications',
      contactMessages: '/api/contact-messages',
      health: '/health'
    }
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Something went wrong!', 
    error: process.env.NODE_ENV === 'development' ? err.message : undefined 
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Export the Express app as a serverless function for Vercel
// Vercel expects a handler function, not the app directly
module.exports = (req, res) => {
  return app(req, res);
};

