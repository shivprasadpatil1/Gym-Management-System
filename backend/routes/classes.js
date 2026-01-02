// backend/routes/classes.js
const express = require('express');
const { body, validationResult } = require('express-validator');
const Class = require('../models/Class');
const { authMiddleware, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

/* -------------------------------------------
   Get all active classes (Public route)
------------------------------------------- */
router.get('/', async (req, res) => {
  try {
    const { category, difficulty, trainer } = req.query;

    let filter = { isActive: true };

    if (category) filter.name = category;
    if (difficulty) filter.difficulty = difficulty;
    if (trainer) filter.trainer = trainer;

    const classes = await Class.find(filter)
      .populate('trainer', 'name email phone trainerInfo')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: classes.length,
      classes,
    });
  } catch (error) {
    console.error('❌ Get classes error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching classes',
      error: error.message,
    });
  }
});

/* -------------------------------------------
   Get single class by ID
------------------------------------------- */
router.get('/:id', async (req, res) => {
  try {
    const classItem = await Class.findById(req.params.id).populate(
      'trainer',
      'name email phone trainerInfo profileImage'
    );

    if (!classItem) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    res.json({
      success: true,
      class: classItem,
    });
  } catch (error) {
    console.error('❌ Get class error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching class',
      error: error.message,
    });
  }
});

/* -------------------------------------------
   Create a new class (Trainer or Admin only)
------------------------------------------- */
router.post(
  '/',
  authMiddleware,
  authorize('trainer', 'admin'),
  [
    body('name').notEmpty().withMessage('Class name is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('price').isNumeric().withMessage('Price must be a number'),
    body('duration').isNumeric().withMessage('Duration must be a number'),
    body('difficulty')
      .isIn(['beginner', 'intermediate', 'advanced'])
      .withMessage('Invalid difficulty level'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array(),
        });
      }

      const classData = {
        ...req.body,
        trainer: req.userId,
      };

      const newClass = await Class.create(classData);
      await newClass.populate('trainer', 'name email phone trainerInfo');

      res.status(201).json({
        success: true,
        message: 'Class created successfully',
        class: newClass,
      });
    } catch (error) {
      console.error('❌ Create class error:', error);
      res.status(500).json({
        success: false,
        message: 'Error creating class',
        error: error.message,
      });
    }
  }
);

/* -------------------------------------------
   Update a class (Trainer or Admin only)
------------------------------------------- */
router.put('/:id', authMiddleware, authorize('trainer', 'admin'), async (req, res) => {
  try {
    let classItem = await Class.findById(req.params.id);
    if (!classItem) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    // Check if trainer owns the class or user is admin
    if (classItem.trainer.toString() !== req.userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this class',
      });
    }

    classItem = await Class.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('trainer', 'name email phone trainerInfo');

    res.json({
      success: true,
      message: 'Class updated successfully',
      class: classItem,
    });
  } catch (error) {
    console.error('❌ Update class error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating class',
      error: error.message,
    });
  }
});

/* -------------------------------------------
   Delete a class (Trainer or Admin only)
------------------------------------------- */
router.delete('/:id', authMiddleware, authorize('trainer', 'admin'), async (req, res) => {
  try {
    const classItem = await Class.findById(req.params.id);

    if (!classItem) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    // Check if trainer owns the class or user is admin
    if (classItem.trainer.toString() !== req.userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this class',
      });
    }

    // Soft delete
    classItem.isActive = false;
    await classItem.save();

    res.json({
      success: true,
      message: 'Class deleted successfully',
    });
  } catch (error) {
    console.error('❌ Delete class error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting class',
      error: error.message,
    });
  }
});

/* -------------------------------------------
   Get classes by trainer (Trainer only)
------------------------------------------- */
router.get('/trainer/my-classes', authMiddleware, authorize('trainer'), async (req, res) => {
  try {
    const classes = await Class.find({ trainer: req.userId })
      .populate('trainer', 'name email phone trainerInfo')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: classes.length,
      classes,
    });
  } catch (error) {
    console.error('❌ Get trainer classes error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching classes',
      error: error.message,
    });
  }
});

module.exports = router;
