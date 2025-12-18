const mongoose = require('mongoose');

const donationRequestSchema = new mongoose.Schema({
  requesterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  requesterName: {
    type: String,
    required: true
  },
  requesterEmail: {
    type: String,
    required: true
  },
  recipientName: {
    type: String,
    required: true
  },
  recipientDistrict: {
    type: String,
    required: true
  },
  recipientUpazila: {
    type: String,
    required: true
  },
  hospitalName: {
    type: String,
    required: true
  },
  fullAddress: {
    type: String,
    required: true
  },
  bloodGroup: {
    type: String,
    required: true,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  },
  donationDate: {
    type: Date,
    required: true
  },
  donationTime: {
    type: String,
    required: true
  },
  requestMessage: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'inprogress', 'done', 'canceled'],
    default: 'pending'
  },
  donorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  donorName: {
    type: String,
    default: ''
  },
  donorEmail: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Indexes for better query performance
donationRequestSchema.index({ requesterId: 1, status: 1 });
donationRequestSchema.index({ status: 1, bloodGroup: 1 });
donationRequestSchema.index({ recipientDistrict: 1, recipientUpazila: 1 });

module.exports = mongoose.model('DonationRequest', donationRequestSchema);

