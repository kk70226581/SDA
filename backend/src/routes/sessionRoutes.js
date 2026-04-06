/**
 * Session Routes
 * API endpoints for session management
 */
const express = require('express');
const router = express.Router();
const sessionController = require('../controllers/sessionController');

/**
 * POST /api/sessions
 * Create a new session
 */
router.post('/', sessionController.createSession);

/**
 * GET /api/sessions/:userId
 * Get user's sessions
 */
router.get('/:userId', sessionController.getUserSessions);

/**
 * GET /api/sessions/:userId/stats
 * Get session statistics
 */
router.get('/:userId/stats', sessionController.getSessionStats);

/**
 * PATCH /api/sessions/:sessionId
 * Update a session
 */
router.patch('/:sessionId', sessionController.updateSession);

/**
 * DELETE /api/sessions/:sessionId
 * Delete a session
 */
router.delete('/:sessionId', sessionController.deleteSession);

module.exports = router;
