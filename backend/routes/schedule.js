const express = require('express');
const Enrollment = require('../models/Enrollment');
const { authMiddleware, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Get member's schedule
router.get('/member/weekly', authMiddleware, authorize('member'), async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ 
      member: req.userId,
      status: 'active'
    }).populate('class');

    res.json({
      success: true,
      enrollments
    });

  } catch (error) {
    console.error('Get schedule error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching schedule',
      error: error.message
    });
  }
});

module.exports = router;