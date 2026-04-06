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
  onToggleSound,
  onAddMinute,
  onSkipForward
}) => {
  return (
    <div className="controls-shell">
      <div className="controls">
        {!isRunning ? (
          <>
            <button className="btn btn-primary" onClick={onResume || onStart}>
              <span className="btn-icon">Start</span>
              Start
            </button>
            <button className="btn btn-secondary" onClick={onReset}>
              <span className="btn-icon">Reset</span>
              Reset
            </button>
          </>
        ) : (
          <>
            <button className="btn btn-warning" onClick={onPause}>
              <span className="btn-icon">Pause</span>
              Pause
            </button>
            <button className="btn btn-secondary" onClick={onReset}>
              <span className="btn-icon">Reset</span>
              Reset
            </button>
          </>
        )}
      </div>

      <div className="secondary-controls">
        <button type="button" className="sound-toggle" onClick={onToggleSound}>
          <span className={`sound-toggle-dot ${soundEnabled ? 'enabled' : 'muted'}`}></span>
          {soundEnabled ? 'Sound On' : 'Sound Off'}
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
