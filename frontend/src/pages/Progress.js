import React, { useEffect, useMemo, useState } from 'react';
import { getStoredAuth } from '../utils/authStorage';
import { sessionService } from '../services/sessionService';
import { userStateService } from '../services/userStateService';
import {
  badgeCatalog,
  calculateStreak,
  dailyMissionCatalog,
  getLevelInfo,
  getLocalDateKey,
  getWeekAnalytics
} from '../utils/focusGame';
import { getStoredSessionHistory, subscribeToSessionHistory } from '../utils/sessionHistoryStorage';
import {
  getStoredTimerState,
  getDurableTimerState,
  mergeDurableTimerState,
  saveStoredTimerState,
  subscribeToTimerState
} from '../utils/timerStateStorage';
import './Progress.css';

const getSessionDateKey = (session) => {
  const rawDate = session.createdAt || session.date;
  const date = rawDate ? new Date(rawDate) : new Date();

  return Number.isNaN(date.getTime()) ? getLocalDateKey() : getLocalDateKey(date);
};

const isCompletedWorkSession = (session) =>
  session.completed !== false && !session.wasSkipped && (session.type || session.sessionType) === 'Work';

const getSessionDurationMinutes = (session) =>
  Math.max(0, Number(session.duration || session.durationMinutes || 0));

const buildDailyStatsFromSessions = (sessions = []) =>
  sessions.reduce((stats, session) => {
    if (!isCompletedWorkSession(session)) return stats;

    const dateKey = getSessionDateKey(session);
    const current = stats[dateKey] || {
      focusMinutes: 0,
      workSessions: 0,
      cleanSessions: 0
    };

    stats[dateKey] = {
      focusMinutes: current.focusMinutes + getSessionDurationMinutes(session),
      workSessions: current.workSessions + 1,
      cleanSessions: current.cleanSessions + (Number(session.distractionCount || session.distractions || 0) === 0 ? 1 : 0)
    };

    return stats;
  }, {});

const mergeDailyStats = (storedStats = {}, sessionStats = {}) => {
  const dateKeys = new Set([
    ...Object.keys(storedStats),
    ...Object.keys(sessionStats)
  ]);

  return Array.from(dateKeys).reduce((stats, dateKey) => {
    const stored = storedStats[dateKey] || {};
    const derived = sessionStats[dateKey] || {};

    stats[dateKey] = {
      focusMinutes: Math.max(stored.focusMinutes || 0, derived.focusMinutes || 0),
      workSessions: Math.max(stored.workSessions || 0, derived.workSessions || 0),
      cleanSessions: Math.max(stored.cleanSessions || 0, derived.cleanSessions || 0)
    };

    return stats;
  }, {});
};

const areDailyStatsEqual = (left = {}, right = {}) => {
  const dateKeys = new Set([
    ...Object.keys(left),
    ...Object.keys(right)
  ]);

  return Array.from(dateKeys).every((dateKey) => (
    (left[dateKey]?.focusMinutes || 0) === (right[dateKey]?.focusMinutes || 0) &&
    (left[dateKey]?.workSessions || 0) === (right[dateKey]?.workSessions || 0) &&
    (left[dateKey]?.cleanSessions || 0) === (right[dateKey]?.cleanSessions || 0)
  ));
};

const normalizeSessionsResponse = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  return [];
};

const getLegacyProgressStats = (state = {}) => {
  const completedSessions = Math.max(
    state.completedWorkSessions || 0,
    state.totalWorkSessions || 0
  );
  const workDurationMinutes = Math.max(1, Math.floor((state.durations?.Work || 1500) / 60));
  const focusMinutes = Math.max(
    state.totalFocusMinutes || 0,
    completedSessions * workDurationMinutes
  );

  return {
    focusMinutes,
    workSessions: completedSessions,
    cleanSessions: state.cleanSessions || 0
  };
};

const addLegacyStatsToToday = (stats = {}, state = {}, todayKey = getLocalDateKey()) => {
  const today = stats[todayKey] || {};
  const hasDatedTodayProgress = (today.focusMinutes || 0) > 0 || (today.workSessions || 0) > 0;
  const legacyStats = getLegacyProgressStats(state);

  if (hasDatedTodayProgress || legacyStats.workSessions === 0) {
    return stats;
  }

  return {
    ...stats,
    [todayKey]: legacyStats
  };
};

const Progress = () => {
  const [timerState, setTimerState] = useState(getStoredTimerState);
  const [storedSessions, setStoredSessions] = useState(getStoredSessionHistory);

  useEffect(() => {
    const authUser = getStoredAuth();
    if (!authUser?.userId) return;

    userStateService.getUserState(authUser.userId)
      .then((response) => {
        if (!response?.data) return;
        setTimerState((prev) => {
          const nextState = mergeDurableTimerState(prev, response.data);
          saveStoredTimerState(nextState);
          return nextState;
        });
      })
      .catch((error) => {
        console.error('Unable to read progress state from backend', error);
      });
  }, []);

  useEffect(() => {
    const authUser = getStoredAuth();
    if (!authUser?.userId) return;

    sessionService.getUserSessions(authUser.userId, { limit: 200 })
      .then((response) => {
        const savedSessions = normalizeSessionsResponse(response);
        if (savedSessions.length > 0) {
          setStoredSessions(savedSessions);
        }
      })
      .catch((error) => {
        console.error('Unable to read progress sessions from backend', error);
      });
  }, []);

  useEffect(() => subscribeToTimerState(setTimerState), []);

  useEffect(() => subscribeToSessionHistory(setStoredSessions), []);

  const sessionLog = useMemo(() => {
    return storedSessions.length ? storedSessions : timerState.sessionLog || [];
  }, [storedSessions, timerState.sessionLog]);

  const todayKey = getLocalDateKey();
  const dailyStats = useMemo(
    () => addLegacyStatsToToday(
      mergeDailyStats(timerState.dailyStats || {}, buildDailyStatsFromSessions(sessionLog)),
      timerState,
      todayKey
    ),
    [sessionLog, timerState, todayKey]
  );
  const todayStats = dailyStats[todayKey] || {
    focusMinutes: 0,
    workSessions: 0,
    cleanSessions: 0
  };
  const streakCount = calculateStreak(dailyStats);
  const levelInfo = getLevelInfo(timerState.lifetimePoints || 0);
  const weekAnalytics = getWeekAnalytics(dailyStats);
  const maxWeekMinutes = Math.max(1, ...weekAnalytics.map((day) => day.minutes));
  const sessionTotals = useMemo(() => {
    const workSessions = sessionLog.filter(isCompletedWorkSession);

    return {
      totalFocusMinutes: workSessions.reduce((sum, session) => sum + getSessionDurationMinutes(session), 0),
      totalWorkSessions: workSessions.length,
      cleanSessions: workSessions.filter(
        (session) => Number(session.distractionCount || session.distractions || 0) === 0
      ).length
    };
  }, [sessionLog]);
  const legacyStats = getLegacyProgressStats(timerState);
  const totalFocusMinutes = Math.max(
    timerState.totalFocusMinutes || 0,
    sessionTotals.totalFocusMinutes,
    legacyStats.focusMinutes
  );
  const totalWorkSessions = Math.max(
    timerState.totalWorkSessions || 0,
    sessionTotals.totalWorkSessions,
    legacyStats.workSessions
  );
  const cleanSessions = Math.max(timerState.cleanSessions || 0, sessionTotals.cleanSessions);
  const claimedMissions = timerState.claimedMissions || {};
  const dailyMissions = dailyMissionCatalog.map((mission) => {
    const value = todayStats[mission.stat] || 0;
    const missionKey = `${todayKey}:${mission.id}`;

    return {
      ...mission,
      progress: Math.min(100, (value / mission.target) * 100),
      claimed: Boolean(claimedMissions[missionKey])
    };
  });
  const badgeStats = {
    cleanSessions,
    level: levelInfo.level,
    redeemCount: timerState.redeemCount || 0,
    streakCount,
    totalFocusMinutes,
    totalWorkSessions
  };
  const unlockedBadges = timerState.unlockedBadges || [];

  useEffect(() => {
    const hasRepairedStats =
      !areDailyStatsEqual(timerState.dailyStats || {}, dailyStats) ||
      (timerState.totalFocusMinutes || 0) !== totalFocusMinutes ||
      (timerState.totalWorkSessions || 0) !== totalWorkSessions ||
      (timerState.cleanSessions || 0) !== cleanSessions;

    if (!hasRepairedStats) return;

    const nextState = {
      ...timerState,
      dailyStats,
      totalFocusMinutes,
      totalWorkSessions,
      cleanSessions
    };
    const authUser = getStoredAuth();

    saveStoredTimerState(nextState);

    if (authUser?.userId) {
      userStateService.updateUserState(authUser.userId, getDurableTimerState(nextState))
        .catch((error) => {
          console.error('Unable to sync repaired progress state to backend', error);
        });
    }
  }, [cleanSessions, dailyStats, timerState, totalFocusMinutes, totalWorkSessions]);

  return (
    <div className="progress-page">
      <section className="progress-hero">
        <div>
          <span className="progress-kicker">Growth</span>
          <h1>Progress</h1>
        </div>

        <div className="progress-score-card">
          <span>Today</span>
          <strong>{todayStats.focusMinutes}m</strong>
          <small>{todayStats.workSessions} sessions - {streakCount} streak - Lv {levelInfo.level}</small>
        </div>
      </section>

      <section className="stat-strip">
        <article>
          <span>Today Focus</span>
          <strong>{todayStats.focusMinutes}m</strong>
        </article>
        <article>
          <span>Today Sessions</span>
          <strong>{todayStats.workSessions}</strong>
        </article>
        <article>
          <span>Total Focus</span>
          <strong>{totalFocusMinutes}m</strong>
        </article>
        <article>
          <span>Total Sessions</span>
          <strong>{totalWorkSessions}</strong>
        </article>
        <article>
          <span>Clean</span>
          <strong>{cleanSessions}</strong>
        </article>
        <article>
          <span>Points</span>
          <strong>{timerState.lifetimePoints || 0}</strong>
        </article>
      </section>

      <section className="progress-grid">
        <div className="progress-card">
          <div className="section-head">
            <span className="progress-kicker">Week</span>
            <strong>{weekAnalytics.reduce((sum, day) => sum + day.minutes, 0)}m</strong>
          </div>
          <div className="progress-week-chart">
            {weekAnalytics.map((day) => (
              <span key={day.key}>
                <i style={{ height: `${Math.max(8, (day.minutes / maxWeekMinutes) * 100)}%` }}></i>
                <small>{day.label}</small>
              </span>
            ))}
          </div>
        </div>

        <div className="progress-card">
          <div className="section-head">
            <span className="progress-kicker">Daily</span>
            <strong>{dailyMissions.filter((mission) => mission.claimed).length}/3</strong>
          </div>
          <div className="progress-missions">
            {dailyMissions.map((mission) => (
              <div key={mission.id} className={mission.claimed ? 'done' : ''}>
                <span>{mission.label}</span>
                <b>{mission.claimed ? 'Done' : `+${mission.reward}`}</b>
                <i><em style={{ width: `${mission.progress}%` }}></em></i>
              </div>
            ))}
          </div>
        </div>

        <div className="progress-card">
          <div className="section-head">
            <span className="progress-kicker">Badges</span>
            <strong>{unlockedBadges.length}/{badgeCatalog.length}</strong>
          </div>
          <div className="progress-badges">
            {badgeCatalog.map((badge) => (
              <span
                key={badge.id}
                className={unlockedBadges.includes(badge.id) || badge.test(badgeStats) ? 'unlocked' : ''}
              >
                {badge.label}
              </span>
            ))}
          </div>
        </div>

        <div className="progress-card log-panel">
          <div className="section-head">
            <span className="progress-kicker">Log</span>
            <strong>{sessionLog.length}</strong>
          </div>
          <div className="progress-log">
            {sessionLog.length === 0 ? (
              <p>No sessions yet.</p>
            ) : (
              sessionLog.slice(0, 10).map((entry) => (
                <article key={entry.id || entry.createdAt}>
                  <span>
                    <strong>{entry.task || entry.subject || entry.type}</strong>
                    <small>{entry.wasSkipped ? 'Skipped' : entry.type || entry.sessionType}</small>
                  </span>
                  <b>{entry.pointsEarned ? `+${entry.pointsEarned}` : `${entry.duration || entry.durationMinutes || 0}m`}</b>
                </article>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Progress;
