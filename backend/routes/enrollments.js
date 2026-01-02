const express = require('express');
const Enrollment = require('../models/Enrollment');
const Class = require('../models/Class');
const { authMiddleware, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Get member's enrollments
router.get('/my-enrollments', authMiddleware, authorize('member'), async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ member: req.userId })
      .populate('class')
      .sort({ enrollmentDate: -1 });

    res.json({
      success: true,
      enrollments
    });

  } catch (error) {
    console.error('Get enrollments error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching enrollments',
      error: error.message
    });
  }
});

// Enroll in class
router.post('/enroll', authMiddleware, authorize('member'), async (req, res) => {
  try {
    const { classId, schedule } = req.body;

    const classItem = await Class.findById(classId);
    if (!classItem) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    const enrollment = await Enrollment.create({
      member: req.userId,
      class: classId,
      paymentAmount: classItem.price,
      schedule
    });

    res.status(201).json({
      success: true,
      message: 'Enrolled successfully',
      enrollment
    });

  } catch (error) {
    console.error('Enrollment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error enrolling in class',
      error: error.message
    });
  }
});

module.exports = router;