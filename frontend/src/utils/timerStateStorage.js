import { getStoredAuth, getUserStorageKey } from './authStorage';

export const TIMER_STATE_STORAGE_NAME = 'focus-timer-dashboard-state';
const TIMER_STATE_EVENT = 'focus-timer-dashboard-state-changed';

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
  window.dispatchEvent(new CustomEvent(TIMER_STATE_EVENT, { detail: state }));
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

export const subscribeToTimerState = (callback) => {
  const currentKey = getTimerStateStorageKey();

  const handleTimerStateChange = (event) => callback(event.detail ?? getStoredTimerState());
  const handleStorage = (event) => {
    if (event.key !== currentKey) return;

    try {
      callback(event.newValue ? JSON.parse(event.newValue) : {});
    } catch (error) {
      console.error('Unable to read changed timer state', error);
      callback({});
    }
  };

  window.addEventListener(TIMER_STATE_EVENT, handleTimerStateChange);
  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener(TIMER_STATE_EVENT, handleTimerStateChange);
    window.removeEventListener('storage', handleStorage);
  };
};
