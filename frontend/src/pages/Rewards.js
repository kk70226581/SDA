import React, { useEffect, useState } from 'react';
import { getStoredAuth } from '../utils/authStorage';
import { userStateService } from '../services/userStateService';
import { getLevelInfo, rewardCatalog } from '../utils/focusGame';
import {
  getDurableTimerState,
  getStoredTimerState,
  mergeDurableTimerState,
  saveStoredTimerState,
  subscribeToTimerState
} from '../utils/timerStateStorage';
import './Rewards.css';

const getRewardInitials = (name) => name
  .split(' ')
  .map((word) => word[0])
  .join('')
  .slice(0, 2)
  .toUpperCase();

const rewardIconMap = {
  'water-bottle': '💧',
  'protein-shake': '🥤',
  'healthy-snack': '🍎',
  'walk-reset': '↗',
  smoothie: '🍓',
  'fitness-bottle': '🏆'
};

const getRewardIcon = (reward) => rewardIconMap[reward.id] || getRewardInitials(reward.name);

const formatRewardDate = (value) => {
  if (!value) return 'Today';
  return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const Rewards = () => {
  const [timerState, setTimerState] = useState(getStoredTimerState);
  const [message, setMessage] = useState(timerState.lastRewardMessage || 'Finish sessions. Spend points.');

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
        console.error('Unable to read rewards state from backend', error);
      });
  }, []);

  useEffect(() => subscribeToTimerState(setTimerState), []);

  const focusPoints = timerState.focusPoints || 0;
  const lifetimePoints = timerState.lifetimePoints || 0;
  const customRewards = timerState.customRewards || [];
  const rewardHistory = timerState.rewardHistory || [];
  const levelInfo = getLevelInfo(lifetimePoints);
  const allRewards = [...rewardCatalog, ...customRewards];
  const sortedRewards = [...allRewards].sort((left, right) => left.cost - right.cost);
  const readyRewards = sortedRewards.filter((reward) => focusPoints >= reward.cost);
  const lockedRewards = sortedRewards.filter((reward) => focusPoints < reward.cost);
  const nextReward = lockedRewards[0];
  const redeemedPoints = rewardHistory.reduce((sum, reward) => sum + (reward.cost || 0), 0);
  const nextRewardProgress = nextReward ? Math.min(100, (focusPoints / nextReward.cost) * 100) : 100;

  const updateTimerState = (updater) => {
    setTimerState((prev) => {
      const nextState = updater(prev);
      saveStoredTimerState(nextState);

      const authUser = getStoredAuth();
      if (authUser?.userId) {
        userStateService.updateUserState(authUser.userId, getDurableTimerState(nextState))
          .catch((error) => {
            console.error('Unable to sync rewards state to backend', error);
          });
      }

      return nextState;
    });
  };

  const handleRedeemReward = (reward) => {
    if (focusPoints < reward.cost) {
      setMessage(`${reward.cost - focusPoints} pts short.`);
      return;
    }

    updateTimerState((prev) => ({
      ...prev,
      focusPoints: focusPoints - reward.cost,
      redeemCount: (prev.redeemCount || 0) + 1,
      lastRewardMessage: `${reward.name} redeemed.`,
      rewardHistory: [
        {
          id: Date.now(),
          name: reward.name,
          cost: reward.cost,
          createdAt: new Date().toISOString()
        },
        ...(prev.rewardHistory || [])
      ].slice(0, 8)
    }));
    setMessage(`${reward.name} redeemed.`);
  };

  const renderRewardCard = (reward, featured = false) => {
    const ready = focusPoints >= reward.cost;
    const progress = Math.min(100, (focusPoints / reward.cost) * 100);

    return (
      <button
        key={reward.id}
        type="button"
        className={`shop-reward ${featured ? 'featured' : ''}`}
        disabled={!ready}
        onClick={() => handleRedeemReward(reward)}
      >
        <span className="reward-mark" aria-hidden="true">{getRewardIcon(reward)}</span>
        <span className="reward-copy">
          <span className="reward-title-row">
            <strong>{reward.name}</strong>
            <em>
              <span aria-hidden="true">{ready ? '✓' : '🔒'}</span>
              {ready ? 'Ready' : 'Locked'}
            </em>
          </span>
          <small>{reward.description}</small>
          <span className="reward-progress">
            <i style={{ width: `${progress}%` }}></i>
          </span>
        </span>
        <b>{ready ? `${reward.cost} pts` : `${reward.cost - focusPoints} left`}</b>
      </button>
    );
  };

  return (
    <div className="game-page">
      <section className="game-hero">
        <div>
          <span className="game-kicker"><span aria-hidden="true">✦</span> Reward board</span>
          <h1>Rewards</h1>
          <p>Trade focused work for small rewards, track what is ready, and keep the routine worth coming back to.</p>
        </div>

        <div className="points-card">
          <div className="points-head">
            <span className="points-icon" aria-hidden="true">★</span>
            <span>Balance</span>
          </div>
          <strong>{focusPoints}</strong>
          <div className="mini-progress">
            <i style={{ width: `${levelInfo.progress}%` }}></i>
          </div>
          <small>Lv {levelInfo.level} / {lifetimePoints} earned</small>
          {nextReward && (
            <p>{nextReward.cost - focusPoints} pts to {nextReward.name}</p>
          )}
        </div>
      </section>

      <section className="reward-stats">
        <article>
          <i aria-hidden="true">✓</i>
          <span>Ready</span>
          <strong>{readyRewards.length}</strong>
        </article>
        <article>
          <i aria-hidden="true">↺</i>
          <span>Redeemed</span>
          <strong>{rewardHistory.length}</strong>
        </article>
        <article>
          <i aria-hidden="true">−</i>
          <span>Spent</span>
          <strong>{redeemedPoints}</strong>
        </article>
        <article>
          <i aria-hidden="true">◆</i>
          <span>Next Goal</span>
          <strong>{nextReward ? `${nextReward.cost - focusPoints}` : '0'}</strong>
        </article>
      </section>

      <section className="shop-grid">
        <div className="shop-main">
          <div className="shop-topline">
            <div>
              <span className="game-kicker"><span aria-hidden="true">◆</span> Pick a reward</span>
              <p className="shop-message">{message}</p>
            </div>
            <span>{readyRewards.length}/{allRewards.length} ready</span>
          </div>

          <div className="featured-rewards">
            {(readyRewards.length > 0 ? readyRewards.slice(0, 2) : sortedRewards.slice(0, 2))
              .map((reward) => renderRewardCard(reward, true))}
          </div>

          <div className="reward-grid">
            {sortedRewards.map((reward) => renderRewardCard(reward))}
          </div>
        </div>

        <aside className="shop-side">
          <div className="next-reward-card">
            <span className="game-kicker"><span aria-hidden="true">↗</span> Next</span>
            {nextReward ? (
              <>
                <span className="side-reward-icon" aria-hidden="true">{getRewardIcon(nextReward)}</span>
                <strong>{nextReward.name}</strong>
                <p>{nextReward.cost - focusPoints} more points</p>
                <div className="mini-progress">
                  <i style={{ width: `${nextRewardProgress}%` }}></i>
                </div>
              </>
            ) : (
              <>
                <strong>Everything ready</strong>
                <p>You can choose any reward.</p>
              </>
            )}
          </div>

          <div className="redeem-card">
            <span className="game-kicker"><span aria-hidden="true">↺</span> History</span>
            {rewardHistory.length === 0 ? (
              <p>No rewards yet.</p>
            ) : (
              rewardHistory.slice(0, 5).map((reward) => (
                <div key={reward.id} className="redeem-row">
                  <i aria-hidden="true">✓</i>
                  <span>
                    <strong>{reward.name}</strong>
                    <small>{formatRewardDate(reward.createdAt)}</small>
                  </span>
                  <b>{reward.cost}</b>
                </div>
              ))
            )}
          </div>
        </aside>
      </section>
    </div>
  );
};

export default Rewards;
