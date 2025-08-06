const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    lowercase: true
  },
  otp: {
    type: String,
    required: true
  },
  purpose: {
    type: String,
    enum: ['registration', 'password-reset', 'email-change'],
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Only needed for password-reset and email-change
  },
  newEmail: {
    type: String, // For email change requests
    lowercase: true
  },
  tempData: {
    type: mongoose.Schema.Types.Mixed // For storing temporary registration data
  },
  attempts: {
    type: Number,
    default: 0,
    max: 5
  },
  isUsed: {
    type: Boolean,
    default: false
  },
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 10 * 60 * 1000), // 10 minutes from now
  }
}, {
  timestamps: true
});

otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

otpSchema.index({ email: 1, purpose: 1 });
otpSchema.index({ userId: 1, purpose: 1 });

otpSchema.methods.isValid = function() {
  return !this.isUsed && this.attempts < 5 && this.expiresAt > new Date();
};

otpSchema.methods.incrementAttempts = async function() {
  this.attempts += 1;
  await this.save();
};

otpSchema.methods.markAsUsed = async function() {
  this.isUsed = true;
  await this.save();
};

otpSchema.statics.cleanup = async function(email, purpose) {
  return await this.deleteMany({
    email,
    purpose,
    $or: [
      { isUsed: true },
      { expiresAt: { $lt: new Date() } },
      { attempts: { $gte: 5 } }
    ]
  });
};

otpSchema.statics.findValidOTP = async function(email, otp, purpose) {
  const result = await this.findOne({
    email,
    otp,
    purpose,
    isUsed: false,
    attempts: { $lt: 5 },
    expiresAt: { $gt: new Date() }
  });
  
  return result;
};

module.exports = mongoose.model('OTP', otpSchema);