import { getStoredAuth, getUserStorageKey } from './authStorage';

const SETTINGS_EVENT = 'focus-timer-settings-changed';

export const getDefaultSettings = () => ({
  workDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  soundEnabled: true,
  notificationsEnabled: true,
  theme: 'light'
});

export const getSettingsStorageKey = () => getUserStorageKey('focus-timer-settings');

export const getStoredSettings = () => {
  const fallback = getDefaultSettings();

  try {
    const raw = localStorage.getItem(getSettingsStorageKey());
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch (error) {
    console.error('Unable to read user settings', error);
    return fallback;
  }
};

export const saveStoredSettings = (settings) => {
  const mergedSettings = { ...getDefaultSettings(), ...settings };
  localStorage.setItem(getSettingsStorageKey(), JSON.stringify(mergedSettings));
  window.dispatchEvent(new CustomEvent(SETTINGS_EVENT, { detail: mergedSettings }));
};

export const subscribeToSettingsChanges = (callback) => {
  const currentKey = getSettingsStorageKey();

  const handleSettingsChange = (event) => callback(event.detail ?? getStoredSettings());
  const handleStorage = (event) => {
    if (event.key === currentKey) {
      callback(event.newValue ? JSON.parse(event.newValue) : getDefaultSettings());
    }
  };

  window.addEventListener(SETTINGS_EVENT, handleSettingsChange);
  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener(SETTINGS_EVENT, handleSettingsChange);
    window.removeEventListener('storage', handleStorage);
  };
};

export const getCurrentUserId = () => getStoredAuth()?.userId || null;
