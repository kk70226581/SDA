/**
 * Settings Page
 * User settings and preferences
 */
import React, { useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { clockStyleCatalog } from '../utils/focusGame';
import {
  getCurrentUserId,
  getDefaultSettings,
  getStoredSettings,
  saveStoredSettings
} from '../utils/userSettingsStorage';
import './Settings.css';

const MAX_CLOCK_IMAGE_SIZE = 1.5 * 1024 * 1024;

const Settings = () => {
  const [settings, setSettings] = useState(getDefaultSettings());
  const [savedMessage, setSavedMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const localSettings = getStoredSettings();
    setSettings(localSettings);

    const userId = getCurrentUserId();
    if (!userId) return;

    authService.getProfile(userId)
      .then((response) => {
        if (response?.data?.settings) {
          const merged = { ...getDefaultSettings(), ...localSettings, ...response.data.settings };
          setSettings(merged);
          saveStoredSettings(merged);
        }
      })
      .catch(() => {});
  }, []);

  const handleChange = (key, value) => {
    setSavedMessage('');
    setErrorMessage('');
    setSettings((prev) => ({
      ...prev,
      [key]: value
    }));
  };

  const handlePhotoUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > MAX_CLOCK_IMAGE_SIZE) {
      setSavedMessage('');
      setErrorMessage('Choose an image under 1.5 MB.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      handleChange('userPhoto', reader.result);
      event.target.value = '';
    };
    reader.readAsDataURL(file);
  };

  const handleClockStyleSelect = (style) => {
    handleChange('clockStyle', style.id);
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

  const selectedStyle = clockStyleCatalog.find((style) => style.id === settings.clockStyle) || clockStyleCatalog[0];

  return (
    <div className="settings-page">
      <div className="settings-container">
        <div className="settings-hero">
          <div>
            <span>Preferences</span>
            <h1 className="page-title">Settings</h1>
          </div>

          <div className={`settings-clock-live clock-card-${selectedStyle.id}`}>
            <span className="settings-clock-face">
              {settings.userPhoto && <img src={settings.userPhoto} alt="" />}
              <i></i>
              <b>25</b>
            </span>
            <strong>{selectedStyle.label}</strong>
          </div>
        </div>

        <div className="settings-card clock-settings-card">
          <div className="settings-section-row">
            <div>
              <h2 className="settings-section">Clock Appearance</h2>
              <p className="settings-description">Every clock style is free. Pick a look and add a personal image to the timer face.</p>
            </div>
            <span className="points-pill">All styles free</span>
          </div>

          <div className="clock-customizer">
            <div className="photo-upload-section">
              <label htmlFor="photo-upload" className="photo-upload-label">
                <div className="photo-upload-box">
                  {settings.userPhoto ? (
                    <img src={settings.userPhoto} alt="Clock" className="photo-preview" />
                  ) : (
                    <div className="photo-placeholder">
                      <span className="upload-icon">+</span>
                      <p>Add clock image</p>
                    </div>
                  )}
                </div>
              </label>
              <input
                id="photo-upload"
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                style={{ display: 'none' }}
              />
              {settings.userPhoto && (
                <button
                  type="button"
                  className="remove-photo-btn"
                  onClick={() => handleChange('userPhoto', null)}
                >
                  Remove Image
                </button>
              )}
            </div>

            <div className="clock-styles-grid">
              {clockStyleCatalog.map((style) => {
                const active = settings.clockStyle === style.id;

                return (
                  <button
                    key={style.id}
                    type="button"
                    className={`clock-style-option clock-card-${style.id} ${active ? 'active' : ''}`}
                    onClick={() => handleClockStyleSelect(style)}
                  >
                    <span className="clock-mini-preview">
                      <i></i>
                      <b>25</b>
                    </span>
                    <strong>{style.label}</strong>
                    <small>{style.description}</small>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="settings-grid">
          <div className="settings-card">
            <h2 className="settings-section">Timer Configuration</h2>

            <div className="setting-item">
              <label>Work Duration (minutes)</label>
              <input
                type="number"
                min="1"
                max="60"
                value={settings.workDuration}
                onChange={(event) => handleChange('workDuration', parseInt(event.target.value, 10))}
              />
            </div>

            <div className="setting-item">
              <label>Short Break Duration (minutes)</label>
              <input
                type="number"
                min="1"
                max="30"
                value={settings.shortBreakDuration}
                onChange={(event) => handleChange('shortBreakDuration', parseInt(event.target.value, 10))}
              />
            </div>

            <div className="setting-item">
              <label>Long Break Duration (minutes)</label>
              <input
                type="number"
                min="1"
                max="60"
                value={settings.longBreakDuration}
                onChange={(event) => handleChange('longBreakDuration', parseInt(event.target.value, 10))}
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
                onChange={(event) => handleChange('soundEnabled', event.target.checked)}
              />
              <label htmlFor="sound">Enable Sound Notifications</label>
            </div>

            <div className="setting-item checkbox">
              <input
                type="checkbox"
                id="notifications"
                checked={settings.notificationsEnabled}
                onChange={(event) => handleChange('notificationsEnabled', event.target.checked)}
              />
              <label htmlFor="notifications">Enable Browser Notifications</label>
            </div>

            <div className="setting-item">
              <label htmlFor="theme">Theme</label>
              <select
                id="theme"
                value={settings.theme}
                onChange={(event) => handleChange('theme', event.target.value)}
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </div>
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
