/**
 * ShortBreakState Class
 * Implements the Short Break state in the State Pattern
 * During short break state, the timer counts down break duration
 */
const TimerState = require('./TimerState');
const WorkState = require('./WorkState');

class ShortBreakState extends TimerState {
  constructor() {
    super();
    this.duration = 5 * 60; // 5 minutes in seconds
    this.timeRemaining = this.duration;
    this.isRunning = false;
  }

  start(context) {
    this.isRunning = true;
    console.log(`[${this.getStateName()}] Timer started - ${this.timeRemaining} seconds remaining`);
    return {
      state: this.getStateName(),
      timeRemaining: this.timeRemaining,
      isRunning: true,
      message: 'Short break started'
    };
  }

  pause(context) {
    this.isRunning = false;
    console.log(`[${this.getStateName()}] Timer paused - ${this.timeRemaining} seconds remaining`);
    return {
      state: this.getStateName(),
      timeRemaining: this.timeRemaining,
      isRunning: false,
      message: 'Short break paused'
    };
  }

  resume(context) {
    this.isRunning = true;
    console.log(`[${this.getStateName()}] Timer resumed - ${this.timeRemaining} seconds remaining`);
    return {
      state: this.getStateName(),
      timeRemaining: this.timeRemaining,
      isRunning: true,
      message: 'Short break resumed'
    };
  }

  reset(context) {
    this.timeRemaining = this.duration;
    this.isRunning = false;
    console.log(`[${this.getStateName()}] Timer reset to ${this.duration} seconds`);
    return {
      state: this.getStateName(),
      timeRemaining: this.timeRemaining,
      isRunning: false,
      message: 'Short break reset'
    };
  }

  tick(context) {
    if (this.isRunning && this.timeRemaining > 0) {
      this.timeRemaining--;

      // If break time is complete, transition back to work
      if (this.timeRemaining === 0) {
        console.log(`[${this.getStateName()}] Short break completed! Transitioning back to Work`);
        context.setState(new WorkState());
        return {
          state: context.getCurrentState().getStateName(),
          timeRemaining: context.getCurrentState().timeRemaining,
          isRunning: true,
          message: 'Short break completed! Back to work',
          stateChanged: true
        };
      }

      return {
        state: this.getStateName(),
        timeRemaining: this.timeRemaining,
        isRunning: true,
        message: 'Taking a short break...'
      };
    }
    return {
      state: this.getStateName(),
      timeRemaining: this.timeRemaining,
      isRunning: false,
      message: 'Short break paused'
    };
  }

  getStateName() {
    return 'Short Break';
  }
}

module.exports = ShortBreakState;
