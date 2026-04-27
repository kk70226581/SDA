/**
 * Session Routes
 * API endpoints for session management
 */
const express = require('express');
const router = express.Router();
const sessionController = require('../controllers/sessionController');


router.post('/', sessionController.createSession);


router.get('/:userId', sessionController.getUserSessions);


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
