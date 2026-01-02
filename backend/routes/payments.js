const express = require('express');
const Payment = require('../models/Payment');
const { authMiddleware, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Get member's payments
router.get('/my-payments', authMiddleware, authorize('member'), async (req, res) => {
  try {
    const payments = await Payment.find({ member: req.userId })
      .populate('class')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      payments
    });

  } catch (error) {
    console.error('Get payments error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching payments',
      error: error.message
    });
  }
});

module.exports = router;