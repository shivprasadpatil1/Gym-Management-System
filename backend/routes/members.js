const express = require('express');
const User = require('../models/User');
const { authMiddleware, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Get member profile
router.get('/profile', authMiddleware, authorize('member'), async (req, res) => {
  try {
    const member = await User.findById(req.userId);
    res.json({
      success: true,
      member
    });
  } catch (error) {
    console.error('Get member profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching profile',
      error: error.message
    });
  }
});

// Update member profile
router.put('/profile', authMiddleware, authorize('member'), async (req, res) => {
  try {
    const member = await User.findByIdAndUpdate(
      req.userId,
      req.body,
      { new: true, runValidators: true }
    );
    
    res.json({
      success: true,
      message: 'Profile updated successfully',
      member
    });
  } catch (error) {
    console.error('Update member profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating profile',
      error: error.message
    });
  }
});

module.exports = router;