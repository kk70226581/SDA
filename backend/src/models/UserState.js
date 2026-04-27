const mongoose = require('mongoose');

const dailyStatsSchema = new mongoose.Schema({
  focusMinutes: {
    type: Number,
    default: 0,
    min: 0
  },
  workSessions: {
    type: Number,
    default: 0,
    min: 0
  },
  cleanSessions: {
    type: Number,
    default: 0,
    min: 0
  }
}, { _id: false });

const rewardHistorySchema = new mongoose.Schema({
  id: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  name: {
    type: String,
    trim: true,
    maxlength: 80,
    required: true
  },
  cost: {
    type: Number,
    default: 0,
    min: 0,
    max: 9999
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

const customRewardSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true
  },
  name: {
    type: String,
    trim: true,
    maxlength: 80,
    required: true
  },
  description: {
    type: String,
    trim: true,
    maxlength: 120,
    default: 'Custom'
  },
  cost: {
    type: Number,
    required: true,
    min: 10,
    max: 9999
  }
}, { _id: false });

const userStateSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  completedWorkSessions: {
    type: Number,
    default: 0,
    min: 0
  },
  focusPoints: {
    type: Number,
    default: 0,
    min: 0
  },
  lifetimePoints: {
    type: Number,
    default: 0,
    min: 0
  },
  lastRewardMessage: {
    type: String,
    trim: true,
    maxlength: 180,
    default: 'Finish a full session to earn points.'
  },
  rewardHistory: {
    type: [rewardHistorySchema],
    default: []
  },
  dailyStats: {
    type: Map,
    of: dailyStatsSchema,
    default: {}
  },
  totalFocusMinutes: {
    type: Number,
    default: 0,
    min: 0
  },
  totalWorkSessions: {
    type: Number,
    default: 0,
    min: 0
  },
  cleanSessions: {
    type: Number,
    default: 0,
    min: 0
  },
  claimedMissions: {
    type: Map,
    of: Boolean,
    default: {}
  },
  unlockedBadges: {
    type: [String],
    default: []
  },
  redeemCount: {
    type: Number,
    default: 0,
    min: 0
  },
  customRewards: {
    type: [customRewardSchema],
    default: []
  },
  goalSessions: {
    type: Number,
    default: 6,
    min: 1,
    max: 12
  }
}, { timestamps: true });

module.exports = mongoose.model('UserState', userStateSchema);
