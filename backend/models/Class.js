const mongoose = require('mongoose');

const classSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Class name is required'],
    enum: ['yoga', 'cardio', 'strength', 'zumba', 'crossfit', 'pilates', 'boxing', 'meditation']
  },
  description: {
    type: String,
    required: [true, 'Class description is required']
  },
  trainer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Trainer is required']
  },
  schedule: [{
    day: {
      type: String,
      enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
      required: true
    },
    startTime: {
      type: String, // Format: "HH:MM"
      required: true
    },
    endTime: {
      type: String, // Format: "HH:MM"
      required: true
    },
    maxParticipants: {
      type: Number,
      default: 20,
      min: 1
    },
    currentParticipants: {
      type: Number,
      default: 0
    }
  }],
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: 0
  },
  duration: {
    type: Number, // in minutes
    required: [true, 'Duration is required'],
    min: 15
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    required: [true, 'Difficulty level is required']
  },
  image: {
    type: String,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Virtual for available spots
classSchema.virtual('availableSpots').get(function() {
  return this.schedule.map(slot => ({
    day: slot.day,
    startTime: slot.startTime,
    endTime: slot.endTime,
    available: slot.maxParticipants - slot.currentParticipants
  }));
});

module.exports = mongoose.model('Class', classSchema);