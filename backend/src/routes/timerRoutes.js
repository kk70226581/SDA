/**
 * Timer Routes
 * API endpoints for timer operations
 */
const express = require('express');
const router = express.Router();
const timerController = require('../controllers/timerController');

/**
 * GET /api/timer/:userId/status
 * Get current timer status
 */
router.get('/:userId/status', timerController.getTimerStatus);

/**
 * POST /api/timer/:userId/start
 * Start the timer
 */
router.post('/:userId/start', timerController.startTimer);

/**
 * POST /api/timer/:userId/pause
 * Pause the timer
 */
router.post('/:userId/pause', timerController.pauseTimer);

/**
 * POST /api/timer/:userId/resume
 * Resume the timer
 */
router.post('/:userId/resume', timerController.resumeTimer);

/**
 * POST /api/timer/:userId/reset
 * Reset the timer
 */
router.post('/:userId/reset', timerController.resetTimer);

/**
 * POST /api/timer/:userId/tick
 * Simulate timer tick (for testing)
 */
router.post('/:userId/tick', timerController.tickTimer);

/**
 * GET /api/timer/:userId/stats
 * Get timer statistics
 */
router.get('/:userId/stats', timerController.getTimerStats);

module.exports = router;
