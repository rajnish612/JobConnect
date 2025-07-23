const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  bio: {
    type: String,
    maxlength: 500
  },
  location: {
    type: String
  },
  skills: [{
    type: String,
    required: true
  }],
  resumeLink: {
    type: String
  },
  socialLinks: {
    github: String,
    linkedin: String,
    portfolio: String
  },
  experience: {
    type: String,
    enum: ['fresher', '1-2 years', '3-5 years', '5+ years']
  }
}, {
  timestamps: true
});

profileSchema.index({ skills: 1 });
profileSchema.index({ location: 1 });

module.exports = mongoose.model('Profile', profileSchema);