const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true,
    maxlength: 1000
  },
  technologies: [{
    type: String,
    required: true
  }],
  githubLink: {
    type: String
  },
  demoLink: {
    type: String
  },
  images: [{
    type: String
  }],
  featured: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

projectSchema.index({ user: 1 });
projectSchema.index({ technologies: 1 });

module.exports = mongoose.model('Project', projectSchema);