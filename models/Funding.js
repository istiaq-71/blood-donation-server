const mongoose = require('mongoose');

const fundingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  userName: {
    type: String,
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  paymentIntentId: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'completed'
  }
}, {
  timestamps: true
});

// Index for payment tracking
fundingSchema.index({ paymentIntentId: 1 }, { unique: true });
fundingSchema.index({ userId: 1, status: 1 });

module.exports = mongoose.model('Funding', fundingSchema);

