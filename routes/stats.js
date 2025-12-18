const express = require('express');
const router = express.Router();
const User = require('../models/User');
const DonationRequest = require('../models/DonationRequest');
const Funding = require('../models/Funding');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Get dashboard statistics (Admin and Volunteer)
router.get('/dashboard', authenticateToken, authorizeRoles('admin', 'volunteer'), async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'donor' });
    const totalRequests = await DonationRequest.countDocuments();
    
    // Calculate total funding from completed payments only
    const fundingRecords = await Funding.find({ status: 'completed' });
    const totalFunding = fundingRecords.reduce((sum, fund) => sum + (fund.amount || 0), 0);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalFunding: Math.round(totalFunding * 100) / 100, // Round to 2 decimal places
        totalRequests
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch statistics' 
    });
  }
});

module.exports = router;

