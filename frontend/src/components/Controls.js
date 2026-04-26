/**
 * Controls Component
 * Timer control buttons (Start, Pause, Resume, Reset)
 */
import React from 'react';
import './Controls.css';

const Controls = ({
  isRunning,
  onStart,
  onPause,
  onResume,
  onReset,
  soundEnabled,
  voiceEnabled,
  onToggleSound,
  onToggleVoice,
  onAddMinute,
  onSkipForward
}) => {
  return (
    <div className="controls-shell">
      <div className="controls">
        {!isRunning ? (
          <>
            <button className="btn btn-primary" onClick={onResume || onStart}>
              Start
            </button>
            <button className="btn btn-secondary" onClick={onReset}>
              Reset
            </button>
          </>
        ) : (
          <>
            <button className="btn btn-warning" onClick={onPause}>
              Pause
            </button>
            <button className="btn btn-secondary" onClick={onReset}>
              Reset
            </button>
          </>
        )}
      </div>

      <div className="secondary-controls">
        <button type="button" className="sound-toggle" onClick={onToggleSound}>
          <span className={`sound-toggle-dot ${soundEnabled ? 'enabled' : 'muted'}`}></span>
          {soundEnabled ? 'Tone On' : 'Tone Off'}
        </button>

        <button type="button" className="sound-toggle" onClick={onToggleVoice}>
          <span className={`sound-toggle-dot ${voiceEnabled ? 'enabled' : 'muted'}`}></span>
          {voiceEnabled ? 'Voice On' : 'Voice Off'}
        </button>

        <button type="button" className="utility-btn" onClick={onAddMinute}>
          +1 min
        </button>

        <button type="button" className="utility-btn" onClick={onSkipForward}>
          Skip
        </button>
      </div>
    </div>
  );
};

export default Controls;
