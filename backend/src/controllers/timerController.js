/**
 * Timer Controller
 * Handles timer operations and state management
 */
const TimerContext = require('../states/TimerContext');

const timerInstances = new Map();

/**
 * Get or create a timer instance for a user
 * @param {string} userId - The user ID
 * @returns {TimerContext} Timer context instance
 */
const getTimerInstance = (userId) => {
  if (!timerInstances.has(userId)) {
    timerInstances.set(userId, new TimerContext());
  }
  return timerInstances.get(userId);
};

/**
 * Get timer status
 */
exports.getTimerStatus = (req, res) => {
  try {
    const { userId } = req.params;
    const timer = getTimerInstance(userId);
    
    res.json({
      success: true,
      data: {
        state: timer.getStateName(),
        timeRemaining: timer.getCurrentState().timeRemaining,
        isRunning: timer.getCurrentState().isRunning,
        stats: timer.getStats()
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

/**
 * Start the timer
 */
exports.startTimer = (req, res) => {
  try {
    const { userId } = req.params;
    const timer = getTimerInstance(userId);
    
    const result = timer.start();
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

/**
 * Pause the timer
 */
exports.pauseTimer = (req, res) => {
  try {
    const { userId } = req.params;
    const timer = getTimerInstance(userId);
    
    const result = timer.pause();
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

/**
 * Resume the timer
 */
exports.resumeTimer = (req, res) => {
  try {
    const { userId } = req.params;
    const timer = getTimerInstance(userId);
    
    const result = timer.resume();
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

/**
 * Reset the timer
 */
exports.resetTimer = (req, res) => {
  try {
    const { userId } = req.params;
    const timer = getTimerInstance(userId);
    
    const result = timer.reset();
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

/**
 * Simulate timer tick
 */
exports.tickTimer = (req, res) => {
  try {
    const { userId } = req.params;
    const timer = getTimerInstance(userId);
    
    const result = timer.tick();
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

/**
 * Get all timer stats
 */
exports.getTimerStats = (req, res) => {
  try {
    const { userId } = req.params;
    const timer = getTimerInstance(userId);
    
    res.json({
      success: true,
      data: timer.getStats()
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};
