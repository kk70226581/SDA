import React, { useEffect, useMemo, useState } from 'react';
import { getStoredAuth } from '../utils/authStorage';
import { userStateService } from '../services/userStateService';
import {
  badgeCatalog,
  calculateStreak,
  dailyMissionCatalog,
  getLevelInfo,
  getLocalDateKey,
  getWeekAnalytics
} from '../utils/focusGame';
import { getStoredSessionHistory } from '../utils/sessionHistoryStorage';
import {
  getStoredTimerState,
  mergeDurableTimerState,
  saveStoredTimerState
} from '../utils/timerStateStorage';
import './Progress.css';

const Progress = () => {
  const [timerState, setTimerState] = useState(getStoredTimerState);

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
  const sessionLog = useMemo(() => {
    const savedHistory = getStoredSessionHistory();
    return savedHistory.length ? savedHistory : timerState.sessionLog || [];
  }, [timerState.sessionLog]);

  const dailyStats = timerState.dailyStats || {};
  const todayKey = getLocalDateKey();
  const todayStats = dailyStats[todayKey] || {
    focusMinutes: 0,
    workSessions: 0,
    cleanSessions: 0
  };
  const streakCount = calculateStreak(dailyStats);
  const levelInfo = getLevelInfo(timerState.lifetimePoints || 0);
  const weekAnalytics = getWeekAnalytics(dailyStats);
  const maxWeekMinutes = Math.max(1, ...weekAnalytics.map((day) => day.minutes));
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
    cleanSessions: timerState.cleanSessions || 0,
    level: levelInfo.level,
    redeemCount: timerState.redeemCount || 0,
    streakCount,
    totalFocusMinutes: timerState.totalFocusMinutes || 0,
    totalWorkSessions: timerState.totalWorkSessions || 0
  };
  const unlockedBadges = timerState.unlockedBadges || [];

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
          <small>{streakCount} streak · Lv {levelInfo.level}</small>
        </div>
      </section>

      <section className="stat-strip">
        <article>
          <span>Focus</span>
          <strong>{timerState.totalFocusMinutes || 0}m</strong>
        </article>
        <article>
          <span>Sessions</span>
          <strong>{timerState.totalWorkSessions || 0}</strong>
        </article>
        <article>
          <span>Clean</span>
          <strong>{timerState.cleanSessions || 0}</strong>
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
