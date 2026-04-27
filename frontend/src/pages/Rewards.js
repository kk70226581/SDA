import React, { useEffect, useState } from 'react';
import { getStoredAuth } from '../utils/authStorage';
import { userStateService } from '../services/userStateService';
import { getLevelInfo, rewardCatalog } from '../utils/focusGame';
import {
  getDurableTimerState,
  getStoredTimerState,
  mergeDurableTimerState,
  saveStoredTimerState
} from '../utils/timerStateStorage';
import './Rewards.css';

const getRewardInitials = (name) => name
  .split(' ')
  .map((word) => word[0])
  .join('')
  .slice(0, 2)
  .toUpperCase();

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

  const focusPoints = timerState.focusPoints || 0;
  const lifetimePoints = timerState.lifetimePoints || 0;
  const customRewards = timerState.customRewards || [];
  const rewardHistory = timerState.rewardHistory || [];
  const levelInfo = getLevelInfo(lifetimePoints);
  const allRewards = [...rewardCatalog, ...customRewards];
  const readyRewards = allRewards.filter((reward) => focusPoints >= reward.cost);
  const lockedRewards = allRewards.filter((reward) => focusPoints < reward.cost);
  const nextReward = lockedRewards[0];
  const redeemedPoints = rewardHistory.reduce((sum, reward) => sum + (reward.cost || 0), 0);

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

    return (
      <button
        key={reward.id}
        type="button"
        className={`shop-reward ${featured ? 'featured' : ''}`}
        disabled={!ready}
        onClick={() => handleRedeemReward(reward)}
      >
        <i>{getRewardInitials(reward.name)}</i>
        <span>
          <strong>{reward.name}</strong>
          <small>{reward.description}</small>
        </span>
        <b>{ready ? `${reward.cost} pts` : `${reward.cost - focusPoints} left`}</b>
      </button>
    );
  };

  return (
    <div className="game-page">
      <section className="game-hero">
        <div>
          <span className="game-kicker">Reward board</span>
          <h1>Rewards</h1>
          <p>Turn finished focus blocks into simple treats that keep the routine feeling good.</p>
        </div>

        <div className="points-card">
          <span>Balance</span>
          <strong>{focusPoints}</strong>
          <div className="mini-progress">
            <i style={{ width: `${levelInfo.progress}%` }}></i>
          </div>
          <small>Lv {levelInfo.level} / {lifetimePoints} earned</small>
        </div>
      </section>

      <section className="reward-stats">
        <article>
          <span>Ready</span>
          <strong>{readyRewards.length}</strong>
        </article>
        <article>
          <span>Redeemed</span>
          <strong>{rewardHistory.length}</strong>
        </article>
        <article>
          <span>Spent</span>
          <strong>{redeemedPoints}</strong>
        </article>
      </section>

      <section className="shop-grid">
        <div className="shop-main">
          <div className="shop-topline">
            <div>
              <span className="game-kicker">Pick a reward</span>
              <p className="shop-message">{message}</p>
            </div>
            <span>{readyRewards.length}/{allRewards.length} ready</span>
          </div>

          {readyRewards.length > 0 && (
            <div className="featured-rewards">
              {readyRewards.slice(0, 2).map((reward) => renderRewardCard(reward, true))}
            </div>
          )}

          <div className="reward-grid">
            {allRewards.map((reward) => renderRewardCard(reward))}
          </div>
        </div>

        <aside className="shop-side">
          <div className="next-reward-card">
            <span className="game-kicker">Next</span>
            {nextReward ? (
              <>
                <strong>{nextReward.name}</strong>
                <p>{nextReward.cost - focusPoints} more points</p>
                <div className="mini-progress">
                  <i style={{ width: `${Math.min(100, (focusPoints / nextReward.cost) * 100)}%` }}></i>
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
            <span className="game-kicker">History</span>
            {rewardHistory.length === 0 ? (
              <p>No rewards yet.</p>
            ) : (
              rewardHistory.slice(0, 5).map((reward) => (
                <div key={reward.id} className="redeem-row">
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
