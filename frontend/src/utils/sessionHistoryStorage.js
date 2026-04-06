import { getStoredAuth, getUserStorageKey } from './authStorage';

const SESSION_EVENT = 'focus-timer-sessions-changed';

export const getSessionHistoryKey = () => getUserStorageKey('focus-timer-session-history');

export const getStoredSessionHistory = () => {
  try {
    const raw = localStorage.getItem(getSessionHistoryKey());
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error('Unable to read session history', error);
    return [];
  }
};

export const appendStoredSession = (session) => {
  const nextSessions = [session, ...getStoredSessionHistory()];
  localStorage.setItem(getSessionHistoryKey(), JSON.stringify(nextSessions));
  window.dispatchEvent(new CustomEvent(SESSION_EVENT, { detail: nextSessions }));
  return nextSessions;
};

export const subscribeToSessionHistory = (callback) => {
  const currentKey = getSessionHistoryKey();

  const handleSessionChange = (event) => callback(event.detail ?? getStoredSessionHistory());
  const handleStorage = (event) => {
    if (event.key === currentKey) {
      callback(event.newValue ? JSON.parse(event.newValue) : []);
    }
  };

  window.addEventListener(SESSION_EVENT, handleSessionChange);
  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener(SESSION_EVENT, handleSessionChange);
    window.removeEventListener('storage', handleStorage);
  };
};

export const getCurrentAuthUser = () => getStoredAuth();
