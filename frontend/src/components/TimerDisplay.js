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
  voiceEnabled,
  currentTask,
  presetName,
  coachMessage,
  motivationalQuote,
  timerStyle,
  userPhoto
}) => {
  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  const elapsedMinutes = Math.floor((totalDuration - timeRemaining) / 60);
  const totalMinutes = Math.floor(totalDuration / 60);

  const getStateClass = () => {
    switch (state) {
      case 'Work':
        return 'work';
      case 'Short Break':
        return 'short-break';
      case 'Long Break':
        return 'long-break';
      default:
        return 'work';
    }
  };

  const stateClass = getStateClass();

  return (
    <div
      className={`timer-display timer-theme-${stateClass} timer-style-${timerStyle}`}
    >
      <div className="timer-display-header">
        <div className="timer-state">
          <span className={`state-badge state-badge-${stateClass}`}>{state}</span>
          <span className={`session-status ${isRunning ? 'running' : 'paused'}`}>
            {isRunning ? 'On' : 'Paused'}
          </span>
        </div>

        <span className="timer-next-state">Next {nextSuggestedState}</span>
      </div>

      <div
        className="timer-ring"
        style={{
          background: `conic-gradient(var(--ring-accent) ${progress}%, rgba(255, 255, 255, 0.08) ${progress}% 100%)`
        }}
      >
        <div className="timer-ring-inner">
          {userPhoto && (
            <img src={userPhoto} alt="" className="timer-face-photo" />
          )}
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

      <div className="timer-progress" aria-label={`Progress ${Math.round(progress)} percent`}>
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{
              width: `${progress}%`
            }}
          ></div>
        </div>
      </div>

      {motivationalQuote && (
        <figure className="timer-quote" key={motivationalQuote.text}>
          <blockquote>{motivationalQuote.text}</blockquote>
          <figcaption>{motivationalQuote.tone}</figcaption>
        </figure>
      )}

      <div className="timer-subline">
        <span>{currentTask || presetName}</span>
        <span>{coachMessage}</span>
      </div>

      <div className="timer-mini-row">
        <span>{Math.round(progress)}%</span>
        <span>{completedWorkSessions} rounds</span>
        <span>{soundEnabled ? 'Tone' : 'Muted'}</span>
        <span>{voiceEnabled ? 'Voice' : 'No voice'}</span>
      </div>
    </div>
  );
};

export default TimerDisplay;
