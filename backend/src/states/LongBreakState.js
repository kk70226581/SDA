/**
 * LongBreakState Class
 * Implements the Long Break state in the State Pattern
 * Long break occurs after 4 work sessions and 3 short breaks
 */
const TimerState = require('./TimerState');
const WorkState = require('./WorkState');

class LongBreakState extends TimerState {
  constructor() {
    super();
    this.duration = 15 * 60; // 15 minutes in seconds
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
      message: 'Long break started'
    };
  }

  pause(context) {
    this.isRunning = false;
    console.log(`[${this.getStateName()}] Timer paused - ${this.timeRemaining} seconds remaining`);
    return {
      state: this.getStateName(),
      timeRemaining: this.timeRemaining,
      isRunning: false,
      message: 'Long break paused'
    };
  }

  resume(context) {
    this.isRunning = true;
    console.log(`[${this.getStateName()}] Timer resumed - ${this.timeRemaining} seconds remaining`);
    return {
      state: this.getStateName(),
      timeRemaining: this.timeRemaining,
      isRunning: true,
      message: 'Long break resumed'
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
      message: 'Long break reset'
    };
  }

  tick(context) {
    if (this.isRunning && this.timeRemaining > 0) {
      this.timeRemaining--;

      // If break time is complete, transition back to work
      if (this.timeRemaining === 0) {
        console.log(`[${this.getStateName()}] Long break completed! Transitioning back to Work`);
        context.setState(new WorkState());
        return {
          state: context.getCurrentState().getStateName(),
          timeRemaining: context.getCurrentState().timeRemaining,
          isRunning: true,
          message: 'Long break completed! Back to work',
          stateChanged: true
        };
      }

      return {
        state: this.getStateName(),
        timeRemaining: this.timeRemaining,
        isRunning: true,
        message: 'Taking a long break...'
      };
    }
    return {
      state: this.getStateName(),
      timeRemaining: this.timeRemaining,
      isRunning: false,
      message: 'Long break paused'
    };
  }

  getStateName() {
    return 'Long Break';
  }
}

module.exports = LongBreakState;
