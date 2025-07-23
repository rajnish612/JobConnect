const express = require('express');
const Profile = require('../models/Profile');
const { auth, checkRole } = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, checkRole(['jobseeker']), async (req, res) => {
  try {
    const { name, bio, location, skills, resumeLink, socialLinks, experience } = req.body;

    if (!name || !skills || skills.length === 0) {
      return res.status(400).json({ message: 'Name and at least one skill are required' });
    }

    const existingProfile = await Profile.findOne({ user: req.user._id });
    if (existingProfile) {
      return res.status(400).json({ message: 'Profile already exists. Use PUT to update.' });
    }

    const profile = new Profile({
      user: req.user._id,
      name,
      bio,
      location,
      skills,
      resumeLink,
      socialLinks,
      experience
    });

    await profile.save();
    await profile.populate('user', 'email role');

    res.status(201).json({ message: 'Profile created successfully', profile });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/me', auth, async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id }).populate('user', 'email role');
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.put('/', auth, checkRole(['jobseeker']), async (req, res) => {
  try {
    const { name, bio, location, skills, resumeLink, socialLinks, experience } = req.body;

    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      { name, bio, location, skills, resumeLink, socialLinks, experience },
      { new: true, runValidators: true }
    ).populate('user', 'email role');

    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    res.json({ message: 'Profile updated successfully', profile });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/search', auth, checkRole(['recruiter']), async (req, res) => {
  try {
    const { skills, location, experience, page = 1, limit = 10 } = req.query;
    
    let query = {};
    
    if (skills) {
      const skillsArray = skills.split(',').map(skill => skill.trim());
      query.skills = { $in: skillsArray };
    }
    
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }
    
    if (experience) {
      query.experience = experience;
    }

    const profiles = await Profile.find(query)
      .populate('user', 'email')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Profile.countDocuments(query);

    res.json({
      profiles,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const profile = await Profile.findById(req.params.id).populate('user', 'email role');
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;