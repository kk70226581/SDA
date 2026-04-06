/**
 * TimerContext Class
 * Context class that maintains the current state and delegates requests to the state object
 * This is the core of the State Pattern implementation
 */
const WorkState = require('./WorkState');

class TimerContext {
  constructor() {
    /**
     * Initialize with Work state by default
     * @type {TimerState}
     */
    this.currentState = new WorkState();
    this.sessionsCompleted = 0;
    this.totalFocusTime = 0;
    this.timerInterval = null;
  }

  /**
   * Set the current state
   * @param {TimerState} state - The new state
   */
  setState(state) {
    this.currentState = state;
    return this.currentState;
  }

  /**
   * Get the current state
   * @returns {TimerState} The current state
   */
  getCurrentState() {
    return this.currentState;
  }

  /**
   * Start the timer by delegating to current state
   * @returns {Object} State information
   */
  start() {
    return this.currentState.start(this);
  }

  /**
   * Pause the timer by delegating to current state
   * @returns {Object} State information
   */
  pause() {
    return this.currentState.pause(this);
  }

  /**
   * Resume the timer by delegating to current state
   * @returns {Object} State information
   */
  resume() {
    return this.currentState.resume(this);
  }

  /**
   * Reset the timer by delegating to current state
   * @returns {Object} State information
   */
  reset() {
    return this.currentState.reset(this);
  }

  /**
   * Handle timer tick by delegating to current state
   * @returns {Object} State information
   */
  tick() {
    const result = this.currentState.tick(this);
    
    // Track sessions completed
    if (result.stateChanged && this.currentState.getStateName() === 'Short Break') {
      this.sessionsCompleted++;
    }

    return result;
  }

  /**
   * Get the current state name
   * @returns {string} The name of the current state
   */
  getStateName() {
    return this.currentState.getStateName();
  }

  /**
   * Get statistics
   * @returns {Object} Statistics object
   */
  getStats() {
    return {
      currentState: this.getStateName(),
      timeRemaining: this.currentState.timeRemaining,
      isRunning: this.currentState.isRunning,
      sessionsCompleted: this.sessionsCompleted,
      totalFocusTime: this.totalFocusTime
    };
  }
}

module.exports = TimerContext;
