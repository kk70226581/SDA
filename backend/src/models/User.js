const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * User Schema
 * Stores user information and preferences
 */
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    match: /.+\@.+\..+/
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  settings: {
    workDuration: {
      type: Number,
      default: 25 // minutes
    },
    shortBreakDuration: {
      type: Number,
      default: 5 // minutes
    },
    longBreakDuration: {
      type: Number,
      default: 15 // minutes
    },
    sessionsBeforeLongBreak: {
      type: Number,
      default: 4
    },
    soundEnabled: {
      type: Boolean,
      default: true
    },
    notificationsEnabled: {
      type: Boolean,
      default: true
    },
    theme: {
      type: String,
      enum: ['light', 'dark'],
      default: 'light'
    },
    clockStyle: {
      type: String,
      enum: ['calm', 'clean', 'glow', 'sunrise', 'ocean', 'forest', 'solar', 'berry'],
      default: 'calm'
    },
    userPhoto: {
      type: String,
      default: null
    },
    clockImageFit: {
      type: String,
      enum: ['cover'],
      default: 'cover'
    }
  },
  statistics: {
    totalSessions: {
      type: Number,
      default: 0
    },
    totalFocusTime: {
      type: Number,
      default: 0 // in minutes
    },
    averageFocusLevel: {
      type: Number,
      default: 0
    },
    currentStreak: {
      type: Number,
      default: 0 // days
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

/**
 * Hash password before saving
 */
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

/**
 * Method to compare passwords
 */
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
