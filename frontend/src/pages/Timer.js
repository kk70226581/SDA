/**
 * Timer Page
 * Main page with the focus timer functionality
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import TimerDisplay from '../components/TimerDisplay';
import Controls from '../components/Controls';
import { getUserStorageKey } from '../utils/authStorage';
import { sessionService } from '../services/sessionService';
import {
  getStoredSettings,
  subscribeToSettingsChanges
} from '../utils/userSettingsStorage';
import {
  appendStoredSession,
  getCurrentAuthUser,
  getStoredSessionHistory
} from '../utils/sessionHistoryStorage';
import './Timer.css';

const stateSequence = ['Work', 'Short Break', 'Long Break'];

const stateDescriptions = {
  Work: 'Deep focus sprint for classwork, revision, or assignments.',
  'Short Break': 'Quick reset to stand up, breathe, and recharge.',
  'Long Break': 'A fuller pause after four strong work sessions.'
};

const presetPlans = [
  {
    id: 'balanced',
    name: 'Balanced Pomodoro',
    label: 'Classic',
    durations: { Work: 25 * 60, 'Short Break': 5 * 60, 'Long Break': 15 * 60 }
  },
  {
    id: 'deep-work',
    name: 'Deep Work',
    label: 'Long focus',
    durations: { Work: 50 * 60, 'Short Break': 10 * 60, 'Long Break': 20 * 60 }
  },
  {
    id: 'quick-revision',
    name: 'Quick Revision',
    label: 'Fast loop',
    durations: { Work: 15 * 60, 'Short Break': 3 * 60, 'Long Break': 10 * 60 }
  }
];

const buildDurationsFromSettings = (settings) => ({
  Work: settings.workDuration * 60,
  'Short Break': settings.shortBreakDuration * 60,
  'Long Break': settings.longBreakDuration * 60
});

const matchesPreset = (durations, preset) =>
  durations.Work === preset.durations.Work &&
  durations['Short Break'] === preset.durations['Short Break'] &&
  durations['Long Break'] === preset.durations['Long Break'];

const Timer = () => {
  const storageKey = getUserStorageKey('focus-timer-dashboard-state');
  const initialSettings = getStoredSettings();
  const settingsDurations = buildDurationsFromSettings(initialSettings);
  const initialPreset = presetPlans.find((preset) => matchesPreset(settingsDurations, preset))?.id || 'custom';
  const [durations, setDurations] = useState(settingsDurations);
  const [selectedPreset, setSelectedPreset] = useState(initialPreset);
  const [state, setState] = useState('Work');
  const [timeRemaining, setTimeRemaining] = useState(settingsDurations.Work);
  const [isRunning, setIsRunning] = useState(false);
  const [completedWorkSessions, setCompletedWorkSessions] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(initialSettings.soundEnabled);
  const [goalSessions, setGoalSessions] = useState(6);
  const [currentTask, setCurrentTask] = useState('');
  const [distractionCount, setDistractionCount] = useState(0);
  const [sessionLog, setSessionLog] = useState([]);
  const audioContextRef = useRef(null);
  const lastCountdownSecondRef = useRef(null);

  useEffect(() => {
    const settings = getStoredSettings();
    const nextDurations = buildDurationsFromSettings(settings);

    setDurations(nextDurations);
    setSoundEnabled(settings.soundEnabled);

    const storedState = window.localStorage.getItem(storageKey);

    if (!storedState) {
      setTimeRemaining(nextDurations.Work);
      return;
    }

    try {
      const parsed = JSON.parse(storedState);

      const matchedPreset = presetPlans.find((preset) => matchesPreset(nextDurations, preset))?.id || 'custom';
      setSelectedPreset(matchedPreset);
      if (parsed.state) setState(parsed.state);
      if (typeof parsed.timeRemaining === 'number') {
        setTimeRemaining(Math.min(parsed.timeRemaining, nextDurations[parsed.state || 'Work']));
      }
      if (typeof parsed.isRunning === 'boolean') setIsRunning(false);
      if (typeof parsed.completedWorkSessions === 'number') setCompletedWorkSessions(parsed.completedWorkSessions);
      if (typeof parsed.goalSessions === 'number') setGoalSessions(parsed.goalSessions);
      if (typeof parsed.currentTask === 'string') setCurrentTask(parsed.currentTask);
      if (typeof parsed.distractionCount === 'number') setDistractionCount(parsed.distractionCount);
      const storedHistory = getStoredSessionHistory();
      if (storedHistory.length > 0) {
        setSessionLog(storedHistory.slice(0, 6));
      } else if (Array.isArray(parsed.sessionLog)) {
        setSessionLog(parsed.sessionLog.slice(0, 6));
      }
    } catch (error) {
      console.error('Unable to read timer state from localStorage', error);
    }
  }, [storageKey]);

  useEffect(() => {
    return subscribeToSettingsChanges((settings) => {
      const nextDurations = buildDurationsFromSettings(settings);
      const matchedPreset = presetPlans.find((preset) => matchesPreset(nextDurations, preset))?.id || 'custom';

      setDurations(nextDurations);
      setSoundEnabled(settings.soundEnabled);
      setSelectedPreset(matchedPreset);
      setTimeRemaining((prev) => {
        if (isRunning) {
          return Math.min(prev, nextDurations[state]);
        }
        return nextDurations[state];
      });
    });
  }, [isRunning, state]);

  useEffect(() => {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        durations,
        selectedPreset,
        state,
        timeRemaining,
        isRunning,
        completedWorkSessions,
        soundEnabled,
        goalSessions,
        currentTask,
        distractionCount,
        sessionLog
      })
    );
  }, [
    storageKey,
    durations,
    selectedPreset,
    state,
    timeRemaining,
    isRunning,
    completedWorkSessions,
    soundEnabled,
    goalSessions,
    currentTask,
    distractionCount,
    sessionLog
  ]);

  const ensureAudioContext = () => {
    if (typeof window === 'undefined' || !('AudioContext' in window || 'webkitAudioContext' in window)) {
      return null;
    }

    if (!audioContextRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      audioContextRef.current = new AudioCtx();
    }

    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume().catch(() => {});
    }

    return audioContextRef.current;
  };

  const playTone = useCallback((frequency, duration, type = 'sine', volume = 0.04, delay = 0) => {
    if (!soundEnabled) return;

    const audioContext = ensureAudioContext();

    if (!audioContext) return;

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    const startTime = audioContext.currentTime + delay;
    const endTime = startTime + duration;

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startTime);

    gainNode.gain.setValueAtTime(0.0001, startTime);
    gainNode.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, endTime);

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.start(startTime);
    oscillator.stop(endTime);
  }, [soundEnabled]);

  const playCountdownTick = useCallback((second) => {
    const pitch = 720 + (5 - second) * 70;
    playTone(pitch, 0.12, 'triangle', 0.035);
  }, [playTone]);

  const playTransitionChime = useCallback(() => {
    playTone(523.25, 0.16, 'sine', 0.05);
    playTone(659.25, 0.2, 'sine', 0.04, 0.12);
  }, [playTone]);

  const playNotification = (nextState) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Focus Timer', {
        body: `Time to switch to ${nextState}.`,
        icon: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 64 64%22%3E%3Crect width=%2264%22 height=%2264%22 rx=%2218%22 fill=%22%230b1120%22/%3E%3Ccircle cx=%2232%22 cy=%2232%22 r=%2218%22 fill=%22none%22 stroke=%22%23fb923c%22 stroke-width=%225%22/%3E%3Cpath d=%22M32 20v13l8 6%22 stroke=%22%23fff7ed%22 stroke-width=%225%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22 fill=%22none%22/%3E%3C/svg%3E'
      });
    }
  };

  const saveCompletedSession = useCallback(async (sessionType) => {
    const completedSession = {
      id: Date.now(),
      type: sessionType,
      task: sessionType === 'Work' ? (currentTask || 'Untitled focus block') : sessionType,
      duration: Math.floor(durations[sessionType] / 60),
      distractionCount,
      createdAt: new Date().toISOString()
    };

    const nextHistory = appendStoredSession(completedSession);
    setSessionLog(nextHistory.slice(0, 6));

    const authUser = getCurrentAuthUser();
    if (!authUser?.userId) return;

    try {
      await sessionService.createSession({
        userId: authUser.userId,
        sessionType,
        durationMinutes: completedSession.duration,
        subject: completedSession.task,
        focusLevel: sessionType === 'Work' ? 5 : 1
      });
    } catch (error) {
      console.error('Unable to sync session to backend', error);
    }
  }, [currentTask, distractionCount, durations]);

  useEffect(() => {
    if (!isRunning) return undefined;

    const transitionState = () => {
      saveCompletedSession(state);
      let nextState = 'Work';

      if (state === 'Work') {
        const nextCompletedWorkSessions = completedWorkSessions + 1;
        setCompletedWorkSessions(nextCompletedWorkSessions);
        nextState = nextCompletedWorkSessions % 4 === 0 ? 'Long Break' : 'Short Break';
      }

      setState(nextState);
      setTimeRemaining(durations[nextState]);
      setIsRunning(true);
      lastCountdownSecondRef.current = null;
      playTransitionChime();
      playNotification(nextState);
    };

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 5 && prev > 0 && lastCountdownSecondRef.current !== prev) {
          lastCountdownSecondRef.current = prev;
          playCountdownTick(prev);
        }

        if (prev <= 1) {
          transitionState();
          return 0;
        }

        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, state, completedWorkSessions, durations, playCountdownTick, playTransitionChime, saveCompletedSession]);

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (!isRunning || timeRemaining > 5) {
      lastCountdownSecondRef.current = null;
    }
  }, [isRunning, timeRemaining, state]);

  const handleStateSelect = (nextState) => {
    ensureAudioContext();
    setIsRunning(false);
    setState(nextState);
    setTimeRemaining(durations[nextState]);
    lastCountdownSecondRef.current = null;
  };

  const handleStart = () => {
    ensureAudioContext();
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleResume = () => {
    ensureAudioContext();
    setIsRunning(true);
  };

  const handleReset = () => {
    setIsRunning(false);
    setState('Work');
    setTimeRemaining(durations.Work);
    setCompletedWorkSessions(0);
    setDistractionCount(0);
    lastCountdownSecondRef.current = null;
  };

  const handleSoundToggle = () => {
    ensureAudioContext();
    setSoundEnabled((prev) => !prev);
  };

  const handlePresetChange = (presetId) => {
    const preset = presetPlans.find((item) => item.id === presetId);

    if (!preset) return;

    setSelectedPreset(presetId);
    setDurations(preset.durations);
    setState('Work');
    setTimeRemaining(preset.durations.Work);
    setIsRunning(false);
    lastCountdownSecondRef.current = null;
  };

  const handleAddMinute = () => {
    setTimeRemaining((prev) => prev + 60);
  };

  const handleSkipForward = () => {
    setTimeRemaining(1);
  };

  const handleGoalChange = (delta) => {
    setGoalSessions((prev) => Math.min(12, Math.max(1, prev + delta)));
  };

  const totalDuration = durations[state];
  const progress = ((totalDuration - timeRemaining) / totalDuration) * 100;
  const focusMinutes = Math.floor((completedWorkSessions * durations.Work) / 60);
  const sessionsUntilLongBreak = completedWorkSessions % 4 === 0 ? 4 : 4 - (completedWorkSessions % 4);
  const nextSuggestedState =
    state === 'Work'
      ? (completedWorkSessions + 1) % 4 === 0
        ? 'Long Break'
        : 'Short Break'
      : 'Work';
  const goalProgress = Math.min(100, (completedWorkSessions / goalSessions) * 100);
  const activePreset = presetPlans.find((preset) => preset.id === selectedPreset) || presetPlans[0];

  const sessionCards = stateSequence.map((sessionName) => ({
    name: sessionName,
    duration: `${Math.floor(durations[sessionName] / 60)} min`,
    description: stateDescriptions[sessionName]
  }));

  return (
    <div className="timer-page">
      <div className="timer-shell">
        <section className="timer-hero">
          <div className="hero-copy">
            <span className="timer-kicker">State Pattern Study Flow</span>
            <h1 className="page-title">Focus Room</h1>
          </div>

          <div className="hero-summary-card">
            <p className="study-card-label">Goal</p>
            <strong>{goalSessions} sessions</strong>
            <div className="goal-progress">
              <div className="goal-progress-fill" style={{ width: `${goalProgress}%` }}></div>
            </div>
            <span>{completedWorkSessions} done</span>
          </div>
        </section>

        <section className="preset-strip">
          {presetPlans.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`preset-card ${selectedPreset === preset.id ? 'active' : ''}`}
              onClick={() => handlePresetChange(preset.id)}
            >
              <span className="preset-label">{preset.label}</span>
              <strong>{preset.name}</strong>
            </button>
          ))}
        </section>

        <div className="timer-layout">
          <div className="timer-main-panel">
            <div className="timer-state-picker" role="tablist" aria-label="Timer states">
              {stateSequence.map((sessionName) => (
                <button
                  key={sessionName}
                  type="button"
                  className={`state-tab ${state === sessionName ? 'active' : ''}`}
                  onClick={() => handleStateSelect(sessionName)}
                >
                  <span className="state-tab-label">{sessionName}</span>
                  <span className="state-tab-time">{Math.floor(durations[sessionName] / 60)} min</span>
                </button>
              ))}
            </div>

            <TimerDisplay
              state={state}
              timeRemaining={timeRemaining}
              isRunning={isRunning}
              progress={progress}
              totalDuration={totalDuration}
              completedWorkSessions={completedWorkSessions}
              nextSuggestedState={nextSuggestedState}
              soundEnabled={soundEnabled}
              currentTask={currentTask}
              presetName={activePreset.name}
            />

            <Controls
              isRunning={isRunning}
              onStart={handleStart}
              onPause={handlePause}
              onResume={handleResume}
              onReset={handleReset}
              soundEnabled={soundEnabled}
              onToggleSound={handleSoundToggle}
              onAddMinute={handleAddMinute}
              onSkipForward={handleSkipForward}
            />
          </div>

          <aside className="timer-side-panel">
            <div className="study-card focus-planner-card">
              <p className="study-card-label">Task</p>
              <input
                className="focus-task-input"
                value={currentTask}
                onChange={(event) => setCurrentTask(event.target.value)}
                placeholder="Current task"
              />
              <div className="planner-meta">
                <button type="button" className="mini-chip" onClick={() => setDistractionCount((prev) => prev + 1)}>
                  Distract
                </button>
                <span>{distractionCount}</span>
              </div>
            </div>

            <div className="study-card highlight-card">
              <p className="study-card-label">Mode</p>
              <h2>{state}</h2>
              <div className="mode-badges">
                <span className="mode-chip">{activePreset.name}</span>
                <span className="mode-chip">{Math.floor(durations[state] / 60)} min block</span>
                <span className="mode-chip">{completedWorkSessions} rounds</span>
                <span className="mode-chip">{focusMinutes} min</span>
                <span className="mode-chip">
                  {sessionsUntilLongBreak} to long break
                </span>
              </div>
            </div>
          </aside>
        </div>

        <section className="bottom-grid">
          <div className="study-card log-card">
            <div className="section-header">
              <div>
                <p className="study-card-label">Recent</p>
                <strong>Log</strong>
              </div>
              <span>{sessionLog.length}</span>
            </div>

            <div className="session-log">
              {sessionLog.length === 0 ? (
                <p className="empty-copy">No sessions yet.</p>
              ) : (
                sessionLog.map((entry) => (
                  <article key={entry.id} className="session-log-item">
                    <div>
                      <strong>{entry.task}</strong>
                      <p>{entry.type}</p>
                    </div>
                    <span>{entry.duration} min</span>
                  </article>
                ))
              )}
            </div>
          </div>

          <div className="study-card goal-card">
            <div className="section-header">
              <div>
                <p className="study-card-label">Target</p>
                <strong>Goal</strong>
              </div>
              <span>{goalSessions}</span>
            </div>

            <div className="goal-controls">
              <button type="button" className="goal-stepper" onClick={() => handleGoalChange(-1)}>
                -
              </button>
              <div className="goal-value">{goalSessions}</div>
              <button type="button" className="goal-stepper" onClick={() => handleGoalChange(1)}>
                +
              </button>
            </div>

            <div className="goal-progress large">
              <div className="goal-progress-fill" style={{ width: `${goalProgress}%` }}></div>
            </div>
            <p className="goal-copy">
              {completedWorkSessions >= goalSessions
                ? 'Goal reached.'
                : `${goalSessions - completedWorkSessions} session${
                    goalSessions - completedWorkSessions === 1 ? '' : 's'
                  } left.`}
            </p>
          </div>
        </section>

        <section className="timer-info">
          {sessionCards.map((session) => (
            <article
              key={session.name}
              className={`info-card ${state === session.name ? 'active' : ''}`}
            >
              <div className="info-card-topline">
                <span>{session.name}</span>
                <strong>{session.duration}</strong>
              </div>
            </article>
          ))}
        </section>
      </div>
    </div>
  );
};

export default Timer;
