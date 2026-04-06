/**
 * TimerDisplay Component
 * Displays the current timer state and time remaining
 */
import React from 'react';
import './TimerDisplay.css';

const TimerDisplay = ({
  state,
  timeRemaining,
  isRunning,
  progress,
  totalDuration,
  completedWorkSessions,
  nextSuggestedState,
  soundEnabled,
  currentTask,
  presetName
}) => {
  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  const elapsedMinutes = Math.floor((totalDuration - timeRemaining) / 60);
  const totalMinutes = Math.floor(totalDuration / 60);

  const getStateColor = () => {
    switch (state) {
      case 'Work':
        return 'state-work';
      case 'Short Break':
        return 'state-short-break';
      case 'Long Break':
        return 'state-long-break';
      default:
        return 'state-work';
    }
  };

  return (
    <div className={`timer-display ${getStateColor()}`}>
      <div className="timer-display-header">
        <div className="timer-state">
          <span className={`state-badge ${getStateColor()}`}>{state}</span>
          <span className={`session-status ${isRunning ? 'running' : 'paused'}`}>
            {isRunning ? 'Running' : 'Paused'}
          </span>
        </div>

        <p className="timer-next-state">
          <strong>{nextSuggestedState}</strong>
        </p>
      </div>

      <div className="timer-context-banner">
        <div>
          <span className="context-label">Task</span>
          <strong>{currentTask || 'No task'}</strong>
        </div>
        <span className="context-chip">{presetName}</span>
      </div>

      <div
        className="timer-ring"
        style={{
          background: `conic-gradient(var(--ring-accent) ${progress}%, rgba(255, 255, 255, 0.08) ${progress}% 100%)`
        }}
      >
        <div className="timer-ring-inner">
          <div className="timer-time">
            <span className="time-value">
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
          </div>

          <p className="timer-supporting-copy">
            {elapsedMinutes}/{totalMinutes} min
          </p>
        </div>
      </div>

      <div className="timer-progress">
        <div className="progress-meta">
          <span>Progress</span>
          <strong>{Math.round(progress)}%</strong>
        </div>

        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{
              width: `${progress}%`
            }}
          ></div>
        </div>
      </div>

      <div className="timer-audio-note">
        <span className={`audio-indicator ${soundEnabled ? 'enabled' : 'muted'}`}></span>
        {soundEnabled ? 'Sound on' : 'Sound off'}
      </div>

      <div className="timer-metrics">
        <article className="metric-pill">
          <span>Rounds</span>
          <strong>{completedWorkSessions}</strong>
        </article>

        <article className="metric-pill">
          <span>Energy</span>
          <strong>{state === 'Work' ? 'Focus' : 'Break'}</strong>
        </article>

        <article className="metric-pill">
          <span>Status</span>
          <strong>{isRunning ? 'On' : 'Off'}</strong>
        </article>
      </div>
    </div>
  );
};

export default TimerDisplay;
