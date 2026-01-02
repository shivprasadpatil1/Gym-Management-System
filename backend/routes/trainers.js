const express = require('express');
const User = require('../models/User');
const Class = require('../models/Class');
const { authMiddleware, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Get trainer profile
router.get('/profile', authMiddleware, authorize('trainer'), async (req, res) => {
  try {
    const trainer = await User.findById(req.userId);
    res.json({
      success: true,
      trainer
    });
  } catch (error) {
    console.error('Get trainer profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching profile',
      error: error.message
    });
  }
});

// Get trainer's classes
router.get('/my-classes', authMiddleware, authorize('trainer'), async (req, res) => {
  try {
    const classes = await Class.find({ trainer: req.userId });
    res.json({
      success: true,
      classes
    });
  } catch (error) {
    console.error('Get trainer classes error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching classes',
      error: error.message
    });
  }
});

module.exports = router;