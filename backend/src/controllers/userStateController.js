const UserState = require('../models/UserState');

const DURABLE_STATE_FIELDS = [
  'completedWorkSessions',
  'focusPoints',
  'lifetimePoints',
  'lastRewardMessage',
  'rewardHistory',
  'dailyStats',
  'totalFocusMinutes',
  'totalWorkSessions',
  'cleanSessions',
  'claimedMissions',
  'unlockedBadges',
  'redeemCount',
  'customRewards',
  'goalSessions'
];

const numberOrDefault = (value, fallback = 0, max = 999999) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(0, Math.round(number)));
};

const safeString = (value, fallback = '', maxLength = 180) => {
  if (typeof value !== 'string') return fallback;
  return value.trim().slice(0, maxLength);
};

const sanitizeDailyStats = (dailyStats = {}) => Object.entries(dailyStats)
  .filter(([key]) => /^\d{4}-\d{2}-\d{2}$/.test(key))
  .reduce((acc, [key, value]) => {
    acc[key] = {
      focusMinutes: numberOrDefault(value?.focusMinutes),
      workSessions: numberOrDefault(value?.workSessions),
      cleanSessions: numberOrDefault(value?.cleanSessions)
    };
    return acc;
  }, {});

const sanitizeBooleanMap = (map = {}) => Object.entries(map)
  .reduce((acc, [key, value]) => {
    if (typeof key === 'string' && key.length <= 80) {
      acc[key] = Boolean(value);
    }
    return acc;
  }, {});

const sanitizeRewardHistory = (rewards = []) => rewards
  .filter((reward) => reward?.name)
  .slice(0, 20)
  .map((reward) => ({
    id: reward.id || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    name: safeString(reward.name, 'Reward', 80),
    cost: numberOrDefault(reward.cost, 0, 9999),
    createdAt: reward.createdAt ? new Date(reward.createdAt) : new Date()
  }));

const sanitizeCustomRewards = (rewards = []) => rewards
  .filter((reward) => reward?.id && reward?.name)
  .slice(0, 20)
  .map((reward) => ({
    id: safeString(reward.id, `custom-${Date.now()}`, 80),
    name: safeString(reward.name, 'Reward', 80),
    description: safeString(reward.description, 'Custom', 120),
    cost: Math.max(10, numberOrDefault(reward.cost, 10, 9999))
  }));

const sanitizeUserState = (payload = {}) => {
  const source = payload.state && typeof payload.state === 'object' ? payload.state : payload;
  const nextState = {};

  DURABLE_STATE_FIELDS.forEach((field) => {
    if (source[field] !== undefined) {
      nextState[field] = source[field];
    }
  });

  if (nextState.completedWorkSessions !== undefined) {
    nextState.completedWorkSessions = numberOrDefault(nextState.completedWorkSessions);
  }
  if (nextState.focusPoints !== undefined) {
    nextState.focusPoints = numberOrDefault(nextState.focusPoints);
  }
  if (nextState.lifetimePoints !== undefined) {
    nextState.lifetimePoints = numberOrDefault(nextState.lifetimePoints);
  }
  if (nextState.lastRewardMessage !== undefined) {
    nextState.lastRewardMessage = safeString(nextState.lastRewardMessage, 'Finish a full session to earn points.');
  }
  if (nextState.rewardHistory !== undefined) {
    nextState.rewardHistory = sanitizeRewardHistory(nextState.rewardHistory);
  }
  if (nextState.dailyStats !== undefined) {
    nextState.dailyStats = sanitizeDailyStats(nextState.dailyStats);
  }
  if (nextState.totalFocusMinutes !== undefined) {
    nextState.totalFocusMinutes = numberOrDefault(nextState.totalFocusMinutes);
  }
  if (nextState.totalWorkSessions !== undefined) {
    nextState.totalWorkSessions = numberOrDefault(nextState.totalWorkSessions);
  }
  if (nextState.cleanSessions !== undefined) {
    nextState.cleanSessions = numberOrDefault(nextState.cleanSessions);
  }
  if (nextState.claimedMissions !== undefined) {
    nextState.claimedMissions = sanitizeBooleanMap(nextState.claimedMissions);
  }
  if (nextState.unlockedBadges !== undefined) {
    nextState.unlockedBadges = [...new Set(
      (Array.isArray(nextState.unlockedBadges) ? nextState.unlockedBadges : [])
        .filter((badge) => typeof badge === 'string')
        .map((badge) => badge.slice(0, 40))
    )].slice(0, 50);
  }
  if (nextState.redeemCount !== undefined) {
    nextState.redeemCount = numberOrDefault(nextState.redeemCount);
  }
  if (nextState.customRewards !== undefined) {
    nextState.customRewards = sanitizeCustomRewards(nextState.customRewards);
  }
  if (nextState.goalSessions !== undefined) {
    nextState.goalSessions = Math.min(12, Math.max(1, numberOrDefault(nextState.goalSessions, 6, 12)));
  }

  return nextState;
};

const serializeUserState = (state) => {
  if (!state) return null;
  const data = state.toObject ? state.toObject() : state;

  return {
    ...data,
    dailyStats: data.dailyStats instanceof Map ? Object.fromEntries(data.dailyStats) : data.dailyStats || {},
    claimedMissions: data.claimedMissions instanceof Map ? Object.fromEntries(data.claimedMissions) : data.claimedMissions || {}
  };
};

exports.getUserState = async (req, res) => {
  try {
    const { userId } = req.params;

    const state = await UserState.findOneAndUpdate(
      { userId },
      { $setOnInsert: { userId } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.json({
      success: true,
      data: serializeUserState(state)
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

exports.updateUserState = async (req, res) => {
  try {
    const { userId } = req.params;
    const statePatch = sanitizeUserState(req.body);

    const state = await UserState.findOneAndUpdate(
      { userId },
      {
        $set: statePatch,
        $setOnInsert: { userId }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    res.json({
      success: true,
      message: 'User state saved',
      data: serializeUserState(state)
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};
