export const rewardCatalog = [
  {
    id: 'water-bottle',
    name: 'Water bottle',
    description: 'Hydration treat',
    cost: 100
  },
  {
    id: 'protein-shake',
    name: 'Protein shake',
    description: 'Post-study boost',
    cost: 160
  },
  {
    id: 'healthy-snack',
    name: 'Healthy snack',
    description: 'Fruit or nuts',
    cost: 220
  },
  {
    id: 'walk-reset',
    name: 'Walk reset',
    description: '15 min walk',
    cost: 260
  },
  {
    id: 'smoothie',
    name: 'Smoothie',
    description: 'Fresh reward',
    cost: 360
  },
  {
    id: 'fitness-bottle',
    name: 'Gym bottle',
    description: 'Big milestone',
    cost: 520
  }
];

export const clockStyleCatalog = [
  {
    id: 'calm',
    label: 'Calm',
    unlockPoints: 0,
    description: 'Soft focus',
    color: '#fb923c'
  },
  {
    id: 'clean',
    label: 'Clean',
    unlockPoints: 0,
    description: 'Minimal',
    color: '#9ca3af'
  },
  {
    id: 'glow',
    label: 'Glow',
    unlockPoints: 0,
    description: 'Bright ring',
    color: '#a78bfa'
  },
  {
    id: 'sunrise',
    label: 'Sunrise',
    unlockPoints: 0,
    description: 'Warm clock',
    color: '#fb7185'
  },
  {
    id: 'ocean',
    label: 'Ocean',
    unlockPoints: 0,
    description: 'Cool clock',
    color: '#2dd4bf'
  },
  {
    id: 'forest',
    label: 'Forest',
    unlockPoints: 0,
    description: 'Deep green',
    color: '#22c55e'
  },
  {
    id: 'solar',
    label: 'Solar',
    unlockPoints: 0,
    description: 'Bright gold',
    color: '#facc15'
  },
  {
    id: 'berry',
    label: 'Berry',
    unlockPoints: 0,
    description: 'Bold pink',
    color: '#ec4899'
  }
];

export const badgeCatalog = [
  { id: 'first', label: 'First', test: (stats) => stats.totalWorkSessions >= 1 },
  { id: 'streak-3', label: '3 day', test: (stats) => stats.streakCount >= 3 },
  { id: 'focus-300', label: '5 hr', test: (stats) => stats.totalFocusMinutes >= 300 },
  { id: 'clean-5', label: 'Clean 5', test: (stats) => stats.cleanSessions >= 5 },
  { id: 'shop', label: 'Shop', test: (stats) => stats.redeemCount >= 1 },
  { id: 'level-5', label: 'Lv 5', test: (stats) => stats.level >= 5 }
];

export const dailyMissionCatalog = [
  { id: 'one-block', label: '1 block', target: 1, reward: 25, stat: 'workSessions' },
  { id: 'thirty-min', label: '30 min', target: 30, reward: 35, stat: 'focusMinutes' },
  { id: 'clean-one', label: 'Clean', target: 1, reward: 40, stat: 'cleanSessions' }
];

export const calculateSessionPoints = (sessionType, durationSeconds, distractions) => {
  const minutes = Math.max(1, Math.round(durationSeconds / 60));
  const basePoints = sessionType === 'Work' ? minutes * 4 : Math.ceil(minutes * 1.5);
  const cleanFocusBonus = sessionType === 'Work' && distractions === 0 ? 15 : 0;
  const longFocusBonus = sessionType === 'Work' && minutes >= 45 ? 25 : 0;

  return basePoints + cleanFocusBonus + longFocusBonus;
};

export const getLocalDateKey = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getDateFromKey = (dateKey) => {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export const shiftDateKey = (dateKey, offset) => {
  const date = getDateFromKey(dateKey);
  date.setDate(date.getDate() + offset);
  return getLocalDateKey(date);
};

export const calculateStreak = (dailyStats = {}) => {
  let cursor = getLocalDateKey();
  let streak = 0;

  if (!dailyStats[cursor]?.focusMinutes) {
    cursor = shiftDateKey(cursor, -1);
  }

  while (dailyStats[cursor]?.focusMinutes > 0) {
    streak += 1;
    cursor = shiftDateKey(cursor, -1);
  }

  return streak;
};

export const getLevelInfo = (points = 0) => {
  const level = Math.floor(Math.sqrt(points / 100)) + 1;
  const levelStart = (level - 1) ** 2 * 100;
  const nextLevel = level ** 2 * 100;
  const progress = ((points - levelStart) / Math.max(1, nextLevel - levelStart)) * 100;

  return {
    level,
    nextLevel,
    progress: Math.min(100, Math.max(0, progress))
  };
};

export const getWeekAnalytics = (dailyStats = {}) => {
  const today = getLocalDateKey();

  return Array.from({ length: 7 }, (_, index) => {
    const key = shiftDateKey(today, index - 6);
    const date = getDateFromKey(key);

    return {
      key,
      label: date.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 1),
      minutes: dailyStats[key]?.focusMinutes || 0
    };
  });
};
