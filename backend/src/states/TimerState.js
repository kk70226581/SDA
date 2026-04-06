/**
 * TimerState Abstract Class
 * Base class for all timer states in the State Pattern
 * Each state defines specific behavior during different timer phases
 */
class TimerState {
  /**
   * Start the timer in this state
   * @param {TimerContext} context - The timer context
   */
  start(context) {
    throw new Error('start() method must be implemented');
  }

  /**
   * Pause the timer in this state
   * @param {TimerContext} context - The timer context
   */
  pause(context) {
    throw new Error('pause() method must be implemented');
  }

  /**
   * Resume the timer in this state
   * @param {TimerContext} context - The timer context
   */
  resume(context) {
    throw new Error('resume() method must be implemented');
  }

  /**
   * Reset the timer in this state
   * @param {TimerContext} context - The timer context
   */
  reset(context) {
    throw new Error('reset() method must be implemented');
  }

  /**
   * Handle timer tick (decrement time)
   * @param {TimerContext} context - The timer context
   */
  tick(context) {
    throw new Error('tick() method must be implemented');
  }

  /**
   * Get the state name
   * @returns {string} The name of the state
   */
  getStateName() {
    throw new Error('getStateName() method must be implemented');
  }
}

module.exports = TimerState;
