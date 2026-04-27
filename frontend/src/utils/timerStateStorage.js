import { getStoredAuth, getUserStorageKey } from './authStorage';

export const TIMER_STATE_STORAGE_NAME = 'focus-timer-dashboard-state';

export const DURABLE_TIMER_STATE_KEYS = [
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

export const getTimerStateStorageKey = () => getUserStorageKey(TIMER_STATE_STORAGE_NAME);

export const getStoredTimerState = () => {
  try {
    return JSON.parse(window.localStorage.getItem(getTimerStateStorageKey())) || {};
  } catch (error) {
    console.error('Unable to read timer state', error);
    return {};
  }
};

export const saveStoredTimerState = (state) => {
  window.localStorage.setItem(getTimerStateStorageKey(), JSON.stringify(state));
};

export const getDurableTimerState = (state = {}) =>
  DURABLE_TIMER_STATE_KEYS.reduce((acc, key) => {
    if (state[key] !== undefined) {
      acc[key] = state[key];
    }
    return acc;
  }, {});

export const mergeDurableTimerState = (localState = {}, remoteState = {}) => ({
  ...localState,
  ...getDurableTimerState(remoteState)
});

export const hasAuthenticatedUser = () => Boolean(getStoredAuth()?.userId);
