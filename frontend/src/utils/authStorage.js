const AUTH_STORAGE_KEY = 'focus-timer-auth';
const AUTH_EVENT = 'focus-timer-auth-changed';

export const getStoredAuth = () => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.error('Unable to read auth storage', error);
    return null;
  }
};

export const saveStoredAuth = (authData) => {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
  window.dispatchEvent(new CustomEvent(AUTH_EVENT, { detail: authData }));
};

export const clearStoredAuth = () => {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  window.dispatchEvent(new CustomEvent(AUTH_EVENT, { detail: null }));
};

export const subscribeToAuthChanges = (callback) => {
  const handleAuthChange = (event) => callback(event.detail ?? getStoredAuth());
  const handleStorage = (event) => {
    if (event.key === AUTH_STORAGE_KEY) {
      callback(event.newValue ? JSON.parse(event.newValue) : null);
    }
  };

  window.addEventListener(AUTH_EVENT, handleAuthChange);
  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener(AUTH_EVENT, handleAuthChange);
    window.removeEventListener('storage', handleStorage);
  };
};

export const getUserStorageKey = (key) => {
  const auth = getStoredAuth();
  return auth?.userId ? `${key}-${auth.userId}` : `${key}-guest`;
};
