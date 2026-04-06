/**
 * WorkState Class
 * Implements the Work state in the State Pattern
 * During work state, the timer counts down work duration
 */
const TimerState = require('./TimerState');
const ShortBreakState = require('./ShortBreakState');

class WorkState extends TimerState {
  constructor() {
    super();
    this.duration = 25 * 60; // 25 minutes in seconds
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
      message: 'Work session started'
    };
  }

  pause(context) {
    this.isRunning = false;
    console.log(`[${this.getStateName()}] Timer paused - ${this.timeRemaining} seconds remaining`);
    return {
      state: this.getStateName(),
      timeRemaining: this.timeRemaining,
      isRunning: false,
      message: 'Work session paused'
    };
  }

  resume(context) {
    this.isRunning = true;
    console.log(`[${this.getStateName()}] Timer resumed - ${this.timeRemaining} seconds remaining`);
    return {
      state: this.getStateName(),
      timeRemaining: this.timeRemaining,
      isRunning: true,
      message: 'Work session resumed'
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
      message: 'Work session reset'
    };
  }

  tick(context) {
    if (this.isRunning && this.timeRemaining > 0) {
      this.timeRemaining--;

      // If work time is complete, transition to short break
      if (this.timeRemaining === 0) {
        console.log(`[${this.getStateName()}] Work session completed! Transitioning to Short Break`);
        context.setState(new ShortBreakState());
        return {
          state: context.getCurrentState().getStateName(),
          timeRemaining: context.getCurrentState().timeRemaining,
          isRunning: true,
          message: 'Work session completed! Starting short break',
          stateChanged: true
        };
      }

      return {
        state: this.getStateName(),
        timeRemaining: this.timeRemaining,
        isRunning: true,
        message: 'Working...'
      };
    }
    return {
      state: this.getStateName(),
      timeRemaining: this.timeRemaining,
      isRunning: false,
      message: 'Work session paused'
    };
  }

  getStateName() {
    return 'Work';
  }
}

module.exports = WorkState;
