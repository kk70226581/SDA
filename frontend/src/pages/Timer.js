/**
 * Timer Page
 * Main page with the focus timer functionality
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import TimerDisplay from '../components/TimerDisplay';
import Controls from '../components/Controls';
import { sessionService } from '../services/sessionService';
import { userStateService } from '../services/userStateService';
import {
  badgeCatalog,
  calculateSessionPoints,
  calculateStreak,
  clockStyleCatalog,
  dailyMissionCatalog,
  getLevelInfo,
  getLocalDateKey
} from '../utils/focusGame';
import {
  getStoredSettings,
  subscribeToSettingsChanges
} from '../utils/userSettingsStorage';
import {
  getDurableTimerState,
  getStoredTimerState,
  getTimerStateStorageKey,
  mergeDurableTimerState,
  saveStoredTimerState
} from '../utils/timerStateStorage';
import {
  appendStoredSession,
  getCurrentAuthUser,
  getStoredSessionHistory
} from '../utils/sessionHistoryStorage';
import './Timer.css';

const stateSequence = ['Work', 'Short Break', 'Long Break'];

const coachLines = {
  Work: [
    'Start small. Stay steady.',
    'Protect this block.',
    'One focused minute at a time.'
  ],
  'Short Break': [
    'Breathe and reset.',
    'Look away. Loosen up.',
    'Good work. Rest now.'
  ],
  'Long Break': [
    'Strong round. Take space.',
    'Rest deeply.',
    'You earned a real pause.'
  ]
};

const motivationalQuotes = [
  {
    text: 'Small steps become strong streaks.',
    tone: 'Momentum'
  },
  {
    text: 'Focus on this minute. The rest will follow.',
    tone: 'Presence'
  },
  {
    text: 'You do not need perfect energy to begin.',
    tone: 'Start'
  },
  {
    text: 'Protect your attention like it matters.',
    tone: 'Focus'
  },
  {
    text: 'One honest session can change the day.',
    tone: 'Progress'
  },
  {
    text: 'Stay gentle. Stay consistent.',
    tone: 'Steady'
  },
  {
    text: 'The work gets lighter when you keep showing up.',
    tone: 'Discipline'
  },
  {
    text: 'Begin again, without drama.',
    tone: 'Reset'
  }
];

const getRandomQuoteIndex = (excludeIndex = -1) => {
  if (motivationalQuotes.length <= 1) return 0;

  let nextIndex = Math.floor(Math.random() * motivationalQuotes.length);

  while (nextIndex === excludeIndex) {
    nextIndex = Math.floor(Math.random() * motivationalQuotes.length);
  }

  return nextIndex;
};

const formatVoiceDuration = (seconds) => {
  const minutes = Math.max(1, Math.ceil(seconds / 60));
  return `${minutes} minute${minutes === 1 ? '' : 's'}`;
};

const getSessionGuidance = (sessionName) => {
  switch (sessionName) {
    case 'Work':
      return 'Keep one task in front of you and avoid switching tabs.';
    case 'Short Break':
      return 'Look away from the screen, relax your shoulders, and breathe slowly.';
    case 'Long Break':
      return 'Stand up, drink water, and give your eyes a real reset.';
    default:
      return 'Stay steady and follow the timer.';
  }
};

const getSessionVoiceMessage = ({
  action,
  sessionName,
  durationSeconds,
  remainingSeconds,
  currentTask
}) => {
  const durationText = formatVoiceDuration(remainingSeconds ?? durationSeconds);
  const taskText = sessionName === 'Work' && currentTask ? ` for ${currentTask}` : '';
  return `${action} ${sessionName.toLowerCase()}${taskText}. ${durationText} ${remainingSeconds ? 'remaining' : 'block'}. ${getSessionGuidance(sessionName)}`;
};

const getTransitionVoiceMessage = ({
  finishedState,
  pointsEarned
}) => {
  const pointsText = pointsEarned > 0 ? ` You earned ${pointsEarned} points.` : '';
  return `${finishedState} complete.${pointsText} The timer is stopped. Choose the next mode when you are ready.`;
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
  const storageKey = getTimerStateStorageKey();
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
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [coachMessage, setCoachMessage] = useState(coachLines.Work[0]);
  const [timerStyle, setTimerStyle] = useState(initialSettings.clockStyle || 'calm');
  const [userPhoto, setUserPhoto] = useState(initialSettings.userPhoto);
  const [focusPoints, setFocusPoints] = useState(0);
  const [lifetimePoints, setLifetimePoints] = useState(0);
  const [lastRewardMessage, setLastRewardMessage] = useState('Finish a full session to earn points.');
  const [rewardHistory, setRewardHistory] = useState([]);
  const [dailyStats, setDailyStats] = useState({});
  const [totalFocusMinutes, setTotalFocusMinutes] = useState(0);
  const [totalWorkSessions, setTotalWorkSessions] = useState(0);
  const [cleanSessions, setCleanSessions] = useState(0);
  const [claimedMissions, setClaimedMissions] = useState({});
  const [unlockedBadges, setUnlockedBadges] = useState([]);
  const [redeemCount, setRedeemCount] = useState(0);
  const [customRewards, setCustomRewards] = useState([]);
  const [achievementToast, setAchievementToast] = useState(null);
  const [motivationalQuoteIndex, setMotivationalQuoteIndex] = useState(() => getRandomQuoteIndex());
  const [goalSessions, setGoalSessions] = useState(6);
  const [currentTask, setCurrentTask] = useState('');
  const [distractionCount, setDistractionCount] = useState(0);
  const [sessionLog, setSessionLog] = useState([]);
  const audioContextRef = useRef(null);
  const lastCountdownSecondRef = useRef(null);
  const lastVoiceSecondRef = useRef(null);
  const completingSessionRef = useRef(false);
  const toastTimeoutRef = useRef(null);
  const backendSyncTimeoutRef = useRef(null);
  const backendReadyRef = useRef(false);

  useEffect(() => {
    const settings = getStoredSettings();
    const nextDurations = buildDurationsFromSettings(settings);

    setDurations(nextDurations);
    setSoundEnabled(settings.soundEnabled);

    const storedState = getStoredTimerState();

    if (Object.keys(storedState).length === 0) {
      setTimeRemaining(nextDurations.Work);
      return;
    }

    try {
      const parsed = storedState;

      const matchedPreset = presetPlans.find((preset) => matchesPreset(nextDurations, preset))?.id || 'custom';
      setSelectedPreset(matchedPreset);
      if (parsed.state) setState(parsed.state);
      if (typeof parsed.timeRemaining === 'number') {
        setTimeRemaining(Math.min(parsed.timeRemaining, nextDurations[parsed.state || 'Work']));
      }
      if (typeof parsed.isRunning === 'boolean') setIsRunning(false);
      if (typeof parsed.completedWorkSessions === 'number') setCompletedWorkSessions(parsed.completedWorkSessions);
      if (typeof parsed.voiceEnabled === 'boolean') setVoiceEnabled(parsed.voiceEnabled);
      if (typeof parsed.coachMessage === 'string') setCoachMessage(parsed.coachMessage);
      const preferredClockStyle = settings.clockStyle || parsed.timerStyle;
      if (clockStyleCatalog.some((option) => option.id === preferredClockStyle)) {
        setTimerStyle(preferredClockStyle);
      }
      if (typeof parsed.focusPoints === 'number') setFocusPoints(parsed.focusPoints);
      if (typeof parsed.lifetimePoints === 'number') setLifetimePoints(parsed.lifetimePoints);
      if (typeof parsed.lastRewardMessage === 'string') setLastRewardMessage(parsed.lastRewardMessage);
      if (Array.isArray(parsed.rewardHistory)) setRewardHistory(parsed.rewardHistory.slice(0, 5));
      if (parsed.dailyStats && typeof parsed.dailyStats === 'object') setDailyStats(parsed.dailyStats);
      if (typeof parsed.totalFocusMinutes === 'number') setTotalFocusMinutes(parsed.totalFocusMinutes);
      if (typeof parsed.totalWorkSessions === 'number') setTotalWorkSessions(parsed.totalWorkSessions);
      if (typeof parsed.cleanSessions === 'number') setCleanSessions(parsed.cleanSessions);
      if (parsed.claimedMissions && typeof parsed.claimedMissions === 'object') setClaimedMissions(parsed.claimedMissions);
      if (Array.isArray(parsed.unlockedBadges)) setUnlockedBadges(parsed.unlockedBadges);
      if (typeof parsed.redeemCount === 'number') setRedeemCount(parsed.redeemCount);
      if (Array.isArray(parsed.customRewards)) setCustomRewards(parsed.customRewards.slice(0, 6));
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
    const authUser = getCurrentAuthUser();

    if (!authUser?.userId) {
      backendReadyRef.current = true;
      return undefined;
    }

    let active = true;

    userStateService.getUserState(authUser.userId)
      .then((response) => {
        if (!active || !response?.data) return;

        const mergedState = mergeDurableTimerState(getStoredTimerState(), response.data);
        saveStoredTimerState(mergedState);

        if (typeof response.data.completedWorkSessions === 'number') setCompletedWorkSessions(response.data.completedWorkSessions);
        if (typeof response.data.focusPoints === 'number') setFocusPoints(response.data.focusPoints);
        if (typeof response.data.lifetimePoints === 'number') setLifetimePoints(response.data.lifetimePoints);
        if (typeof response.data.lastRewardMessage === 'string') setLastRewardMessage(response.data.lastRewardMessage);
        if (Array.isArray(response.data.rewardHistory)) setRewardHistory(response.data.rewardHistory.slice(0, 8));
        if (response.data.dailyStats && typeof response.data.dailyStats === 'object') setDailyStats(response.data.dailyStats);
        if (typeof response.data.totalFocusMinutes === 'number') setTotalFocusMinutes(response.data.totalFocusMinutes);
        if (typeof response.data.totalWorkSessions === 'number') setTotalWorkSessions(response.data.totalWorkSessions);
        if (typeof response.data.cleanSessions === 'number') setCleanSessions(response.data.cleanSessions);
        if (response.data.claimedMissions && typeof response.data.claimedMissions === 'object') setClaimedMissions(response.data.claimedMissions);
        if (Array.isArray(response.data.unlockedBadges)) setUnlockedBadges(response.data.unlockedBadges);
        if (typeof response.data.redeemCount === 'number') setRedeemCount(response.data.redeemCount);
        if (Array.isArray(response.data.customRewards)) setCustomRewards(response.data.customRewards.slice(0, 6));
        if (typeof response.data.goalSessions === 'number') setGoalSessions(response.data.goalSessions);
      })
      .catch((error) => {
        console.error('Unable to sync timer state from backend', error);
      })
      .finally(() => {
        backendReadyRef.current = true;
      });

    return () => {
      active = false;
    };
  }, []);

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
      // Update timer style from user preferences
      if (settings.clockStyle) {
        setTimerStyle(settings.clockStyle);
      }
      // Update user photo from preferences
      if (settings.userPhoto !== undefined) {
        setUserPhoto(settings.userPhoto);
      }
    });
  }, [isRunning, state]);

  useEffect(() => {
    saveStoredTimerState({
      durations,
      selectedPreset,
      state,
      timeRemaining,
      isRunning,
      completedWorkSessions,
      soundEnabled,
      voiceEnabled,
      coachMessage,
      timerStyle,
      focusPoints,
      lifetimePoints,
      lastRewardMessage,
      rewardHistory,
      dailyStats,
      totalFocusMinutes,
      totalWorkSessions,
      cleanSessions,
      claimedMissions,
      unlockedBadges,
      redeemCount,
      customRewards,
      goalSessions,
      currentTask,
      distractionCount,
      sessionLog
    });
  }, [
    storageKey,
    durations,
    selectedPreset,
    state,
    timeRemaining,
    isRunning,
    completedWorkSessions,
    soundEnabled,
    voiceEnabled,
    coachMessage,
    timerStyle,
    focusPoints,
    lifetimePoints,
    lastRewardMessage,
    rewardHistory,
    dailyStats,
    totalFocusMinutes,
    totalWorkSessions,
    cleanSessions,
    claimedMissions,
    unlockedBadges,
    redeemCount,
    customRewards,
    goalSessions,
    currentTask,
    distractionCount,
    sessionLog
  ]);

  useEffect(() => {
    const authUser = getCurrentAuthUser();

    if (!authUser?.userId || !backendReadyRef.current) return undefined;

    if (backendSyncTimeoutRef.current) {
      window.clearTimeout(backendSyncTimeoutRef.current);
    }

    backendSyncTimeoutRef.current = window.setTimeout(() => {
      userStateService.updateUserState(authUser.userId, getDurableTimerState({
        completedWorkSessions,
        focusPoints,
        lifetimePoints,
        lastRewardMessage,
        rewardHistory,
        dailyStats,
        totalFocusMinutes,
        totalWorkSessions,
        cleanSessions,
        claimedMissions,
        unlockedBadges,
        redeemCount,
        customRewards,
        goalSessions
      })).catch((error) => {
        console.error('Unable to sync timer state to backend', error);
      });
    }, 800);

    return () => {
      if (backendSyncTimeoutRef.current) {
        window.clearTimeout(backendSyncTimeoutRef.current);
      }
    };
  }, [
    completedWorkSessions,
    focusPoints,
    lifetimePoints,
    lastRewardMessage,
    rewardHistory,
    dailyStats,
    totalFocusMinutes,
    totalWorkSessions,
    cleanSessions,
    claimedMissions,
    unlockedBadges,
    redeemCount,
    customRewards,
    goalSessions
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

  const speak = useCallback((message, options = {}) => {
    if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();

    const utterance = new window.SpeechSynthesisUtterance(message);
    utterance.rate = options.rate || 0.95;
    utterance.pitch = options.pitch || 1;
    utterance.volume = options.volume || 0.88;
    window.speechSynthesis.speak(utterance);
  }, [voiceEnabled]);

  const pickCoachMessage = useCallback((nextState) => {
    const lines = coachLines[nextState] || coachLines.Work;
    return lines[Math.floor(Math.random() * lines.length)];
  }, []);

  const speakCoachMessage = useCallback((nextState, action = 'Starting', remainingSeconds = null) => {
    const message = getSessionVoiceMessage({
      action,
      sessionName: nextState,
      durationSeconds: durations[nextState],
      remainingSeconds,
      currentTask
    });
    setCoachMessage(message);
    speak(message);
  }, [currentTask, durations, speak]);

  const rotateMotivationalQuote = useCallback(() => {
    setMotivationalQuoteIndex((prev) => getRandomQuoteIndex(prev));
  }, []);

  const showAchievement = useCallback((message) => {
    setAchievementToast(message);

    if (toastTimeoutRef.current) {
      window.clearTimeout(toastTimeoutRef.current);
    }

    toastTimeoutRef.current = window.setTimeout(() => {
      setAchievementToast(null);
    }, 2800);
  }, []);

  const playNotification = useCallback((nextState) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Focus Timer', {
        body: `Time to switch to ${nextState}.`,
        icon: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 64 64%22%3E%3Crect width=%2264%22 height=%2264%22 rx=%2218%22 fill=%22%230b1120%22/%3E%3Ccircle cx=%2232%22 cy=%2232%22 r=%2218%22 fill=%22none%22 stroke=%22%23fb923c%22 stroke-width=%225%22/%3E%3Cpath d=%22M32 20v13l8 6%22 stroke=%22%23fff7ed%22 stroke-width=%225%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22 fill=%22none%22/%3E%3C/svg%3E'
      });
    }
  }, []);

  const recordSessionStats = useCallback((sessionType) => {
    if (sessionType !== 'Work') return;

    const minutes = Math.floor(durations[sessionType] / 60);
    const dateKey = getLocalDateKey();
    const isCleanSession = distractionCount === 0;

    setTotalFocusMinutes((prev) => prev + minutes);
    setTotalWorkSessions((prev) => prev + 1);
    if (isCleanSession) {
      setCleanSessions((prev) => prev + 1);
    }

    setDailyStats((prev) => {
      const today = prev[dateKey] || {
        focusMinutes: 0,
        workSessions: 0,
        cleanSessions: 0
      };

      return {
        ...prev,
        [dateKey]: {
          focusMinutes: today.focusMinutes + minutes,
          workSessions: today.workSessions + 1,
          cleanSessions: today.cleanSessions + (isCleanSession ? 1 : 0)
        }
      };
    });
  }, [distractionCount, durations]);

  const awardSessionPoints = useCallback((sessionType) => {
    const pointsEarned = calculateSessionPoints(sessionType, durations[sessionType], distractionCount);

    setFocusPoints((prev) => prev + pointsEarned);
    setLifetimePoints((prev) => prev + pointsEarned);
    setLastRewardMessage(`+${pointsEarned} pts for finishing ${sessionType.toLowerCase()} on time.`);
    showAchievement(`+${pointsEarned} pts`);

    return pointsEarned;
  }, [distractionCount, durations, showAchievement]);

  const saveCompletedSession = useCallback(async (sessionType, pointsEarned = 0, wasSkipped = false) => {
    const completedSession = {
      id: Date.now(),
      type: sessionType,
      task: sessionType === 'Work' ? (currentTask || 'Untitled focus block') : sessionType,
      duration: Math.floor(durations[sessionType] / 60),
      pointsEarned,
      wasSkipped,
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
        focusLevel: sessionType === 'Work' ? 5 : 1,
        distractions: distractionCount,
        pointsEarned,
        wasSkipped
      });
    } catch (error) {
      console.error('Unable to sync session to backend', error);
    }
  }, [currentTask, distractionCount, durations]);

  const completeCurrentSession = useCallback((wasSkipped = false) => {
    if (completingSessionRef.current) return;
    completingSessionRef.current = true;

    const finishedState = state;
    const pointsEarned = wasSkipped ? 0 : awardSessionPoints(finishedState);
    const suggestedState =
      finishedState === 'Work'
        ? (completedWorkSessions + 1) % 4 === 0
          ? 'Long Break'
          : 'Short Break'
        : 'Work';

    if (wasSkipped) {
      setLastRewardMessage('Skipped sessions do not earn points.');
      showAchievement('No points');
    } else {
      recordSessionStats(finishedState);
    }

    saveCompletedSession(finishedState, pointsEarned, wasSkipped);

    if (finishedState === 'Work') {
      if (!wasSkipped) {
        const nextCompletedWorkSessions = completedWorkSessions + 1;
        setCompletedWorkSessions(nextCompletedWorkSessions);
      }
      setDistractionCount(0);
    }

    setTimeRemaining(0);
    setIsRunning(false);
    lastCountdownSecondRef.current = null;
    lastVoiceSecondRef.current = null;
    playTransitionChime();
    setCoachMessage(`${finishedState} complete. Choose the next mode when you are ready.`);

    if (!wasSkipped) {
      speak(getTransitionVoiceMessage({
        finishedState,
        pointsEarned
      }));
      playNotification(suggestedState);
    }

    window.setTimeout(() => {
      completingSessionRef.current = false;
    }, 250);
  }, [
    state,
    completedWorkSessions,
    awardSessionPoints,
    recordSessionStats,
    saveCompletedSession,
    showAchievement,
    playTransitionChime,
    playNotification,
    speak
  ]);

  useEffect(() => {
    if (!isRunning) return undefined;

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          window.setTimeout(() => completeCurrentSession(false), 0);
          return 0;
        }

        const nextSecond = prev - 1;

        if (nextSecond <= 5 && nextSecond > 0 && lastCountdownSecondRef.current !== nextSecond) {
          lastCountdownSecondRef.current = nextSecond;
          playCountdownTick(nextSecond);
        }

        if (nextSecond <= 5 && nextSecond > 0 && lastVoiceSecondRef.current !== nextSecond) {
          lastVoiceSecondRef.current = nextSecond;
          speak(String(nextSecond), { rate: 1.18, pitch: 1.08, volume: 0.95 });
        }

        return nextSecond;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [
    isRunning,
    completeCurrentSession,
    playCountdownTick,
    speak
  ]);

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const quoteInterval = window.setInterval(() => {
      rotateMotivationalQuote();
    }, 12000);

    return () => window.clearInterval(quoteInterval);
  }, [rotateMotivationalQuote]);

  useEffect(() => {
    if (!isRunning || timeRemaining > 5) {
      lastCountdownSecondRef.current = null;
      lastVoiceSecondRef.current = null;
    }
  }, [isRunning, timeRemaining, state]);

  useEffect(() => () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    if (toastTimeoutRef.current) {
      window.clearTimeout(toastTimeoutRef.current);
    }

    if (backendSyncTimeoutRef.current) {
      window.clearTimeout(backendSyncTimeoutRef.current);
    }
  }, []);

  const handleStateSelect = (nextState) => {
    ensureAudioContext();
    setIsRunning(false);
    setState(nextState);
    setTimeRemaining(durations[nextState]);
    lastCountdownSecondRef.current = null;
    lastVoiceSecondRef.current = null;
    setCoachMessage(pickCoachMessage(nextState));
    rotateMotivationalQuote();
  };

  const handleStart = () => {
    ensureAudioContext();
    if (timeRemaining <= 0) {
      setTimeRemaining(durations[state]);
      lastCountdownSecondRef.current = null;
      lastVoiceSecondRef.current = null;
    }
    setIsRunning(true);
    speakCoachMessage(state, 'Starting');
    rotateMotivationalQuote();
  };

  const handlePause = () => {
    setIsRunning(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const handleResume = () => {
    ensureAudioContext();
    if (timeRemaining <= 0) {
      setTimeRemaining(durations[state]);
      lastCountdownSecondRef.current = null;
      lastVoiceSecondRef.current = null;
      setIsRunning(true);
      speakCoachMessage(state, 'Starting');
      return;
    }

    setIsRunning(true);
    rotateMotivationalQuote();
    if (timeRemaining === durations[state]) {
      speakCoachMessage(state, 'Starting');
    } else {
      speakCoachMessage(state, 'Resuming', timeRemaining);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setState('Work');
    setTimeRemaining(durations.Work);
    setCompletedWorkSessions(0);
    setDistractionCount(0);
    lastCountdownSecondRef.current = null;
    lastVoiceSecondRef.current = null;
    setCoachMessage(coachLines.Work[0]);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const handleSoundToggle = () => {
    ensureAudioContext();
    setSoundEnabled((prev) => !prev);
  };

  const handleVoiceToggle = () => {
    setVoiceEnabled((prev) => {
      const nextValue = !prev;

      if (!nextValue && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }

      return nextValue;
    });
  };

  const handleAddMinute = () => {
    setSelectedPreset('custom');
    setDurations((prev) => ({
      ...prev,
      [state]: prev[state] + 60
    }));
    setTimeRemaining((prev) => prev + 60);
  };

  const handleSkipForward = () => {
    completeCurrentSession(true);
  };

  const totalDuration = durations[state];
  const progress = ((totalDuration - timeRemaining) / totalDuration) * 100;
  const focusMinutes = Math.floor((completedWorkSessions * durations.Work) / 60);
  const nextSuggestedState =
    state === 'Work'
      ? (completedWorkSessions + 1) % 4 === 0
        ? 'Long Break'
        : 'Short Break'
      : 'Work';
  const activePreset = presetPlans.find((preset) => preset.id === selectedPreset) || {
    id: 'custom',
    name: 'Custom',
    label: 'Edited'
  };
  const todayKey = getLocalDateKey();
  const todayStats = dailyStats[todayKey] || {
    focusMinutes: 0,
    workSessions: 0,
    cleanSessions: 0
  };
  const streakCount = calculateStreak(dailyStats);
  const levelInfo = getLevelInfo(lifetimePoints);
  const motivationalQuote = motivationalQuotes[motivationalQuoteIndex];
  const dailyMissions = dailyMissionCatalog.map((mission) => {
    const value = todayStats[mission.stat] || 0;
    const missionKey = `${todayKey}:${mission.id}`;

    return {
      ...mission,
      value,
      progress: Math.min(100, (value / mission.target) * 100),
      complete: value >= mission.target,
      claimed: Boolean(claimedMissions[missionKey]),
      missionKey
    };
  });

  useEffect(() => {
    const completedMissions = dailyMissions.filter((mission) => mission.complete && !mission.claimed);

    if (completedMissions.length === 0) return;

    const bonusPoints = completedMissions.reduce((sum, mission) => sum + mission.reward, 0);

    setClaimedMissions((prev) => {
      const nextClaimed = { ...prev };
      completedMissions.forEach((mission) => {
        nextClaimed[mission.missionKey] = true;
      });
      return nextClaimed;
    });
    setFocusPoints((prev) => prev + bonusPoints);
    setLifetimePoints((prev) => prev + bonusPoints);
    setLastRewardMessage(`+${bonusPoints} pts from daily goals.`);
    showAchievement(`Daily +${bonusPoints}`);
  }, [dailyMissions, showAchievement]);

  useEffect(() => {
    const badgeStats = {
      cleanSessions,
      level: levelInfo.level,
      redeemCount,
      streakCount,
      totalFocusMinutes,
      totalWorkSessions
    };
    const newlyUnlocked = badgeCatalog.filter(
      (badge) => badge.test(badgeStats) && !unlockedBadges.includes(badge.id)
    );

    if (newlyUnlocked.length === 0) return;

    setUnlockedBadges((prev) => [
      ...prev,
      ...newlyUnlocked.map((badge) => badge.id)
    ]);
    showAchievement(`${newlyUnlocked[0].label} badge`);
  }, [
    cleanSessions,
    levelInfo.level,
    redeemCount,
    streakCount,
    totalFocusMinutes,
    totalWorkSessions,
    unlockedBadges,
    showAchievement
  ]);

  return (
    <div className="timer-page">
      {achievementToast && (
        <div className="achievement-toast" role="status">
          {achievementToast}
        </div>
      )}

      <div className="timer-shell">
        <div className="timer-layout">
          <div className="timer-main-panel">
            <div className="timer-toolbar">
              <div className="timer-state-picker" role="tablist" aria-label="Timer states">
                {stateSequence.map((sessionName) => (
                  <button
                    key={sessionName}
                    type="button"
                    className={`state-tab ${state === sessionName ? 'active' : ''}`}
                    onClick={() => handleStateSelect(sessionName)}
                  >
                    <span className="state-tab-label">{sessionName}</span>
                    <span className="state-tab-time">{Math.floor(durations[sessionName] / 60)}m</span>
                  </button>
                ))}
              </div>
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
              voiceEnabled={voiceEnabled}
              currentTask={currentTask}
              presetName={activePreset.name}
              coachMessage={coachMessage}
              motivationalQuote={motivationalQuote}
              timerStyle={timerStyle}
              userPhoto={userPhoto}
            />

            <Controls
              isRunning={isRunning}
              onStart={handleStart}
              onPause={handlePause}
              onResume={handleResume}
              onReset={handleReset}
              soundEnabled={soundEnabled}
              voiceEnabled={voiceEnabled}
              onToggleSound={handleSoundToggle}
              onToggleVoice={handleVoiceToggle}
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
                <span className="mode-chip">{completedWorkSessions} rounds</span>
                <span className="mode-chip">{focusMinutes} min</span>
                <span className="mode-chip">Lv {levelInfo.level}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Timer;
