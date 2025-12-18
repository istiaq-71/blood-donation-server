const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Funding = require('../models/Funding');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

// Create payment intent
router.post('/create-payment-intent', authenticateToken, async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || amount < 1) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid amount' 
      });
    }

    const user = await User.findById(req.user._id);
    if (user.status !== 'active') {
      return res.status(403).json({ 
        success: false, 
        message: 'Blocked users cannot make donations' 
      });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: 'usd',
      metadata: {
        userId: req.user._id.toString(),
        userName: req.user.name,
        timestamp: new Date().toISOString()
      }
    });

    res.json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret
      }
    });
  } catch (error) {
    console.error('Stripe error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to create payment intent' 
    });
  }
});

// Confirm payment and save funding
router.post('/confirm', authenticateToken, async (req, res) => {
  try {
    const { paymentIntentId, amount } = req.body;

    if (!paymentIntentId || !amount) {
      return res.status(400).json({ 
        success: false, 
        message: 'Payment intent ID and amount are required' 
      });
    }

    // Verify payment intent
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({ 
        success: false, 
        message: 'Payment not completed' 
      });
    }

    // Check if funding already exists
    const existingFunding = await Funding.findOne({ paymentIntentId });
    if (existingFunding) {
      return res.status(400).json({ 
        success: false, 
        message: 'Funding already recorded' 
      });
    }

    // Create funding record
    const funding = new Funding({
      userId: req.user._id,
      userName: req.user.name,
      amount,
      paymentIntentId,
      status: 'completed'
    });

    await funding.save();

    res.status(201).json({
      success: true,
      message: 'Funding recorded successfully',
      data: { funding }
    });
  } catch (error) {
    console.error('Funding confirmation error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to confirm funding' 
    });
  }
});

// Get all funding records
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const fundings = await Funding.find()
      .populate('userId', 'name email avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Funding.countDocuments();

    res.json({
      success: true,
      data: {
        fundings,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalFundings: total,
          hasNext: skip + fundings.length < total,
          hasPrev: parseInt(page) > 1
        }
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch funding records' 
    });
  }
});

module.exports = router;

