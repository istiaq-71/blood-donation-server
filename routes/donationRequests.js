const express = require('express');
const router = express.Router();
const DonationRequest = require('../models/DonationRequest');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Create donation request
router.post('/', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user.status !== 'active') {
      return res.status(403).json({ 
        success: false, 
        message: 'Blocked users cannot create donation requests' 
      });
    }

    const {
      recipientName,
      recipientDistrict,
      recipientUpazila,
      hospitalName,
      fullAddress,
      bloodGroup,
      donationDate,
      donationTime,
      requestMessage
    } = req.body;

    const donationRequest = new DonationRequest({
      requesterId: req.user._id,
      requesterName: req.user.name,
      requesterEmail: req.user.email,
      recipientName,
      recipientDistrict,
      recipientUpazila,
      hospitalName,
      fullAddress,
      bloodGroup,
      donationDate,
      donationTime,
      requestMessage,
      status: 'pending'
    });

    await donationRequest.save();

    res.status(201).json({
      success: true,
      message: 'Donation request created successfully',
      data: { donationRequest }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to create donation request',
      error: error.message 
    });
  }
});

// Public endpoint: Get pending donation requests (no authentication required)
router.get('/public', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10
    } = req.query;

    const query = { status: 'pending' }; // Only show pending requests for public

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const donationRequests = await DonationRequest.find(query)
      .populate('requesterId', 'name email avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await DonationRequest.countDocuments(query);

    res.json({
      success: true,
      data: {
        donationRequests,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalRequests: total,
          hasNext: skip + donationRequests.length < total,
          hasPrev: parseInt(page) > 1
        }
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch donation requests' 
    });
  }
});

// Get all donation requests (with filters) - Protected route
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { 
      status, 
      bloodGroup, 
      district, 
      page = 1, 
      limit = 10,
      myRequests = false,
      donorId
    } = req.query;

    const query = {};

    // If donorId is provided, filter by donor (for donation history)
    if (donorId) {
      query.donorId = donorId;
    }

    // If myRequests is true, only show user's own requests
    if (myRequests === 'true') {
      query.requesterId = req.user._id;
    }

    // If user is donor, only show their requests
    if (req.user.role === 'donor' && myRequests !== 'false' && !donorId) {
      query.requesterId = req.user._id;
    }

    // If user is volunteer or admin, show all requests
    if (req.user.role === 'volunteer' || req.user.role === 'admin') {
      // Can see all requests, but can filter
    }

    if (status) {
      query.status = status;
    } else if (req.query.pendingOnly === 'true') {
      // For public page - only pending requests
      query.status = 'pending';
    }

    if (bloodGroup) {
      query.bloodGroup = bloodGroup;
    }

    if (district) {
      query.recipientDistrict = district;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const donationRequests = await DonationRequest.find(query)
      .populate('requesterId', 'name email avatar')
      .populate('donorId', 'name email avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await DonationRequest.countDocuments(query);

    res.json({
      success: true,
      data: {
        donationRequests,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalRequests: total,
          hasNext: skip + donationRequests.length < total,
          hasPrev: parseInt(page) > 1
        }
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch donation requests' 
    });
  }
});

// Get single donation request
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const donationRequest = await DonationRequest.findById(req.params.id)
      .populate('requesterId', 'name email avatar')
      .populate('donorId', 'name email avatar bloodGroup district upazila');

    if (!donationRequest) {
      return res.status(404).json({ 
        success: false, 
        message: 'Donation request not found' 
      });
    }

    res.json({
      success: true,
      data: { donationRequest }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch donation request' 
    });
  }
});

// Update donation request
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const donationRequest = await DonationRequest.findById(req.params.id);

    if (!donationRequest) {
      return res.status(404).json({ 
        success: false, 
        message: 'Donation request not found' 
      });
    }

    // Only requester, admin, or volunteer can update
    const canUpdate = 
      donationRequest.requesterId.toString() === req.user._id.toString() ||
      req.user.role === 'admin' ||
      req.user.role === 'volunteer';

    if (!canUpdate) {
      return res.status(403).json({ 
        success: false, 
        message: 'Not authorized to update this request' 
      });
    }

    // Volunteers can only update status
    if (req.user.role === 'volunteer') {
      if (req.body.status) {
        donationRequest.status = req.body.status;
      }
    } else {
      // Admin and requester can update all fields
      const {
        recipientName,
        recipientDistrict,
        recipientUpazila,
        hospitalName,
        fullAddress,
        bloodGroup,
        donationDate,
        donationTime,
        requestMessage,
        status
      } = req.body;

      if (recipientName) donationRequest.recipientName = recipientName;
      if (recipientDistrict) donationRequest.recipientDistrict = recipientDistrict;
      if (recipientUpazila) donationRequest.recipientUpazila = recipientUpazila;
      if (hospitalName) donationRequest.hospitalName = hospitalName;
      if (fullAddress) donationRequest.fullAddress = fullAddress;
      if (bloodGroup) donationRequest.bloodGroup = bloodGroup;
      if (donationDate) donationRequest.donationDate = donationDate;
      if (donationTime) donationRequest.donationTime = donationTime;
      if (requestMessage) donationRequest.requestMessage = requestMessage;
      if (status) donationRequest.status = status;
    }

    await donationRequest.save();

    const updated = await DonationRequest.findById(req.params.id)
      .populate('requesterId', 'name email avatar')
      .populate('donorId', 'name email avatar');

    res.json({
      success: true,
      message: 'Donation request updated successfully',
      data: { donationRequest: updated }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update donation request' 
    });
  }
});

// Donate blood (change status to inprogress)
router.post('/:id/donate', authenticateToken, async (req, res) => {
  try {
    const { phone, message } = req.body;
    
    if (!phone) {
      return res.status(400).json({ 
        success: false, 
        message: 'Phone number is required' 
      });
    }

    const donationRequest = await DonationRequest.findById(req.params.id);

    if (!donationRequest) {
      return res.status(404).json({ 
        success: false, 
        message: 'Donation request not found' 
      });
    }

    if (donationRequest.status !== 'pending') {
      return res.status(400).json({ 
        success: false, 
        message: 'This request is no longer available' 
      });
    }

    const user = await User.findById(req.user._id);
    if (user.status !== 'active') {
      return res.status(403).json({ 
        success: false, 
        message: 'Blocked users cannot donate' 
      });
    }

    // Update user's phone if provided
    if (phone && phone !== user.phone) {
      user.phone = phone;
      await user.save();
    }

    donationRequest.status = 'inprogress';
    donationRequest.donorId = req.user._id;
    donationRequest.donorName = req.user.name;
    donationRequest.donorEmail = req.user.email;
    donationRequest.donorPhone = phone;
    donationRequest.donorMessage = message || '';

    await donationRequest.save();

    // Create notification for requester
    const requester = await User.findById(donationRequest.requesterId);
    if (requester) {
      const notification = new Notification({
        userId: requester._id,
        donationRequestId: donationRequest._id,
        type: 'donation_confirmed',
        title: `Blood Donation Confirmed for ${donationRequest.recipientName}`,
        message: `${req.user.name} has confirmed to donate blood for your request.`,
        donorName: req.user.name,
        donorPhone: phone,
        donorMessage: message || ''
      });
      await notification.save();

      // Log notification (in production, you can send email/SMS here)
      console.log(`\n=== DONATION NOTIFICATION ===`);
      console.log(`To: ${requester.name} (${requester.email})`);
      console.log(`Subject: Blood Donation Confirmed for ${donationRequest.recipientName}`);
      console.log(`Message: ${req.user.name} has confirmed to donate blood for your request.`);
      console.log(`Donor Details:`);
      console.log(`  Name: ${req.user.name}`);
      console.log(`  Email: ${req.user.email}`);
      console.log(`  Phone: ${phone}`);
      console.log(`  Blood Group: ${req.user.bloodGroup}`);
      if (message) {
        console.log(`  Message: ${message}`);
      }
      console.log(`=============================\n`);
    }

    const updated = await DonationRequest.findById(req.params.id)
      .populate('requesterId', 'name email avatar')
      .populate('donorId', 'name email avatar');

    res.json({
      success: true,
      message: 'Donation confirmed successfully',
      data: { donationRequest: updated }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to confirm donation' 
    });
  }
});

// Update donation status (done or canceled)
router.patch('/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;
    const donationRequest = await DonationRequest.findById(req.params.id);

    if (!donationRequest) {
      return res.status(404).json({ 
        success: false, 
        message: 'Donation request not found' 
      });
    }

    // Only requester, donor, admin, or volunteer can update status
    const canUpdate = 
      donationRequest.requesterId.toString() === req.user._id.toString() ||
      donationRequest.donorId?.toString() === req.user._id.toString() ||
      req.user.role === 'admin' ||
      req.user.role === 'volunteer';

    if (!canUpdate) {
      return res.status(403).json({ 
        success: false, 
        message: 'Not authorized to update status' 
      });
    }

    if (!['pending', 'inprogress', 'done', 'canceled'].includes(status)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid status' 
      });
    }

    donationRequest.status = status;
    await donationRequest.save();

    const updated = await DonationRequest.findById(req.params.id)
      .populate('requesterId', 'name email avatar')
      .populate('donorId', 'name email avatar');

    res.json({
      success: true,
      message: 'Status updated successfully',
      data: { donationRequest: updated }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update status' 
    });
  }
});

// Delete donation request
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const donationRequest = await DonationRequest.findById(req.params.id);

    if (!donationRequest) {
      return res.status(404).json({ 
        success: false, 
        message: 'Donation request not found' 
      });
    }

    // Only requester or admin can delete
    const canDelete = 
      donationRequest.requesterId.toString() === req.user._id.toString() ||
      req.user.role === 'admin';

    if (!canDelete) {
      return res.status(403).json({ 
        success: false, 
        message: 'Not authorized to delete this request' 
      });
    }

    await DonationRequest.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Donation request deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete donation request' 
    });
  }
});

module.exports = router;

