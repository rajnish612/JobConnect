const express = require('express');
const Project = require('../models/Project');
const { auth, checkRole } = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, checkRole(['jobseeker']), async (req, res) => {
  try {
    const { title, description, technologies, githubLink, demoLink, images, featured } = req.body;

    if (!title || !description || !technologies || technologies.length === 0) {
      return res.status(400).json({ message: 'Title, description, and technologies are required' });
    }

    const project = new Project({
      user: req.user._id,
      title,
      description,
      technologies,
      githubLink,
      demoLink,
      images: images || [],
      featured: featured || false
    });

    await project.save();
    res.status(201).json({ message: 'Project created successfully', project });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/my-projects', auth, checkRole(['jobseeker']), async (req, res) => {
  try {
    const projects = await Project.find({ user: req.user._id }).sort({ featured: -1, createdAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/user/:userId', auth, async (req, res) => {
  try {
    const projects = await Project.find({ user: req.params.userId }).sort({ featured: -1, createdAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.put('/:id', auth, checkRole(['jobseeker']), async (req, res) => {
  try {
    const { title, description, technologies, githubLink, demoLink, images, featured } = req.body;

    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { title, description, technologies, githubLink, demoLink, images, featured },
      { new: true, runValidators: true }
    );

    if (!project) {
      return res.status(404).json({ message: 'Project not found or unauthorized' });
    }

    res.json({ message: 'Project updated successfully', project });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.delete('/:id', auth, checkRole(['jobseeker']), async (req, res) => {
  try {
    const project = await Project.findOneAndDelete({ _id: req.params.id, user: req.user._id });

    if (!project) {
      return res.status(404).json({ message: 'Project not found or unauthorized' });
    }

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;