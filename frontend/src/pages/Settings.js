/**
 * Settings Page
 * User settings and preferences
 */
import React, { useEffect, useState } from 'react';
import { authService } from '../services/authService';
import {
  getCurrentUserId,
  getDefaultSettings,
  getStoredSettings,
  saveStoredSettings
} from '../utils/userSettingsStorage';
import './Settings.css';

const Settings = () => {
  const [settings, setSettings] = useState(getDefaultSettings());
  const [savedMessage, setSavedMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    setSettings(getStoredSettings());

    const userId = getCurrentUserId();
    if (!userId) return;

    authService.getProfile(userId)
      .then((response) => {
        if (response?.data?.settings) {
          const merged = { ...getDefaultSettings(), ...response.data.settings };
          setSettings(merged);
          saveStoredSettings(merged);
        }
      })
      .catch(() => {});
  }, []);

  const handleChange = (key, value) => {
    setSavedMessage('');
    setErrorMessage('');
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSave = async () => {
    saveStoredSettings(settings);

    const userId = getCurrentUserId();

    try {
      if (userId) {
        await authService.updateSettings(userId, settings);
      }
      setSavedMessage('Settings saved');
      setErrorMessage('');
    } catch (error) {
      setSavedMessage('Saved locally');
      setErrorMessage(error.message);
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-container">
        <h1 className="page-title">Settings</h1>

        <div className="settings-card">
          <h2 className="settings-section">Timer Configuration</h2>

          <div className="setting-item">
            <label>Work Duration (minutes)</label>
            <input
              type="number"
              min="1"
              max="60"
              value={settings.workDuration}
              onChange={(e) => handleChange('workDuration', parseInt(e.target.value, 10))}
            />
          </div>

          <div className="setting-item">
            <label>Short Break Duration (minutes)</label>
            <input
              type="number"
              min="1"
              max="30"
              value={settings.shortBreakDuration}
              onChange={(e) => handleChange('shortBreakDuration', parseInt(e.target.value, 10))}
            />
          </div>

          <div className="setting-item">
            <label>Long Break Duration (minutes)</label>
            <input
              type="number"
              min="1"
              max="60"
              value={settings.longBreakDuration}
              onChange={(e) => handleChange('longBreakDuration', parseInt(e.target.value, 10))}
            />
          </div>
        </div>

        <div className="settings-card">
          <h2 className="settings-section">Preferences</h2>

          <div className="setting-item checkbox">
            <input
              type="checkbox"
              id="sound"
              checked={settings.soundEnabled}
              onChange={(e) => handleChange('soundEnabled', e.target.checked)}
            />
            <label htmlFor="sound">Enable Sound Notifications</label>
          </div>

          <div className="setting-item checkbox">
            <input
              type="checkbox"
              id="notifications"
              checked={settings.notificationsEnabled}
              onChange={(e) => handleChange('notificationsEnabled', e.target.checked)}
            />
            <label htmlFor="notifications">Enable Browser Notifications</label>
          </div>

          <div className="setting-item">
            <label htmlFor="theme">Theme</label>
            <select
              id="theme"
              value={settings.theme}
              onChange={(e) => handleChange('theme', e.target.value)}
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </div>
        </div>

        <button className="save-button" onClick={handleSave}>Save Settings</button>
        {savedMessage && <p className="settings-saved">{savedMessage}</p>}
        {errorMessage && <p className="settings-error">{errorMessage}</p>}
      </div>
    </div>
  );
};

export default Settings;
