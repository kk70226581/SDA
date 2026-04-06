/**
 * Dashboard Page
 * Displays user statistics and session history
 */
import React, { useEffect, useState } from 'react';
import { getStoredAuth, getUserStorageKey } from '../utils/authStorage';
import { sessionService } from '../services/sessionService';
import { getStoredSessionHistory, subscribeToSessionHistory } from '../utils/sessionHistoryStorage';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalSessions: 0,
    totalFocusTime: 0,
    averageFocusLevel: 0,
    currentStreak: 0
  });
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    const authUser = getStoredAuth();
    const rawState = localStorage.getItem(getUserStorageKey('focus-timer-dashboard-state'));
    const loadDashboard = async () => {
      try {
        if (authUser?.userId) {
          const response = await sessionService.getUserSessions(authUser.userId, { limit: 50 });
          const savedSessions = Array.isArray(response.data) ? response.data : [];
          const totalFocusTime = savedSessions
            .filter((session) => session.sessionType === 'Work')
            .reduce((sum, session) => sum + (session.durationMinutes || 0), 0);

          setStats({
            totalSessions: savedSessions.length,
            totalFocusTime,
            averageFocusLevel:
              savedSessions.length > 0
                ? savedSessions.reduce((sum, session) => sum + (session.focusLevel || 0), 0) / savedSessions.length
                : 0,
            currentStreak: savedSessions.length > 0 ? 1 : 0
          });

          setSessions(
            savedSessions.map((session, index) => ({
              id: session._id || index,
              date: new Date(session.date).toLocaleString(),
              type: session.sessionType,
              duration: session.durationMinutes,
              focusLevel: session.focusLevel || 0
            }))
          );
          return;
        }

        const localSessions = getStoredSessionHistory();
        const timerState = rawState ? JSON.parse(rawState) : {};
        const totalSessions = localSessions.length || timerState.completedWorkSessions || 0;
        const totalFocusTime = localSessions.reduce((sum, session) => sum + (session.duration || 0), 0);

        setStats({
          totalSessions,
          totalFocusTime,
          averageFocusLevel: totalSessions > 0 ? 5 : 0,
          currentStreak: totalSessions > 0 ? 1 : 0
        });

        setSessions(
          localSessions.map((session, index) => ({
            id: session.id || index,
            date: session.createdAt ? new Date(session.createdAt).toLocaleString() : (authUser?.username || 'User'),
            type: session.type,
            duration: session.duration,
            focusLevel: 5
          }))
        );
      } catch (error) {
        console.error('Unable to read dashboard state', error);
        setSessions([]);
      }
    };

    loadDashboard();

    return subscribeToSessionHistory((localSessions) => {
      if (authUser?.userId) return;

      const totalFocusTime = localSessions.reduce((sum, session) => sum + (session.duration || 0), 0);
      setStats({
        totalSessions: localSessions.length,
        totalFocusTime,
        averageFocusLevel: localSessions.length > 0 ? 5 : 0,
        currentStreak: localSessions.length > 0 ? 1 : 0
      });
      setSessions(
        localSessions.map((session, index) => ({
          id: session.id || index,
          date: session.createdAt ? new Date(session.createdAt).toLocaleString() : (authUser?.username || 'User'),
          type: session.type,
          duration: session.duration,
          focusLevel: 5
        }))
      );
    });
  }, []);

  const formatTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="dashboard-page">
      <h1 className="page-title">Dashboard</h1>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{stats.totalSessions}</div>
          <div className="stat-label">Total Sessions</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{formatTime(stats.totalFocusTime)}</div>
          <div className="stat-label">Total Focus Time</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.averageFocusLevel.toFixed(1)}/5.0</div>
          <div className="stat-label">Average Focus Level</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.currentStreak}</div>
          <div className="stat-label">Current Streak (days)</div>
        </div>
      </div>

      <div className="sessions-section">
        <h2 className="section-title">Recent Sessions</h2>
        <div className="sessions-list">
          {sessions.length === 0 ? (
            <div className="session-empty">No saved sessions yet.</div>
          ) : (
            sessions.map((session) => (
              <div key={session.id} className="session-item">
                <div className="session-type-badge" style={{
                  background: session.type === 'Work' ? '#ef4444' :
                    session.type === 'Short Break' ? '#10b981' : '#3b82f6'
                }}>
                  {session.type === 'Work' ? 'W' : session.type === 'Short Break' ? 'S' : 'L'}
                </div>
                <div className="session-info">
                  <div className="session-date">{session.date}</div>
                  <div className="session-type">{session.type}</div>
                </div>
                <div className="session-details">
                  <span className="session-duration">{session.duration}m</span>
                  {session.focusLevel > 0 && (
                    <span className="session-focus">5/5</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
