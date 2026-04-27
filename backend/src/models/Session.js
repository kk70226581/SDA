const mongoose = require('mongoose');

/**
 * Session Schema
 * Stores information about each study session
 */
const sessionSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  date: {
    type: Date,
    default: Date.now,
    index: true
  },
  sessionType: {
    type: String,
    enum: ['Work', 'Short Break', 'Long Break'],
    required: true
  },
  durationMinutes: {
    type: Number,
    required: true
  },
  completed: {
    type: Boolean,
    default: false
  },
  wasSkipped: {
    type: Boolean,
    default: false
  },
  pointsEarned: {
    type: Number,
    default: 0,
    min: 0
  },
  subject: {
    type: String,
    default: 'General'
  },
  notes: {
    type: String,
    default: ''
  },
  focusLevel: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  },
  distractions: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

/**
 * Virtual for formatted date
 */
sessionSchema.virtual('formattedDate').get(function() {
  return this.date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
});

module.exports = mongoose.model('Session', sessionSchema);
