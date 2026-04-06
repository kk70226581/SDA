/**
 * Authentication Routes
 * API endpoints for user authentication
 */
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

/**
 * POST /api/auth/register
 * Register a new user
 */
router.post('/register', authController.register);

/**
 * POST /api/auth/login
 * Login user
 */
router.post('/login', authController.login);

/**
 * GET /api/auth/profile/:userId
 * Get user profile
 */
router.get('/profile/:userId', authController.getProfile);

/**
 * PATCH /api/auth/settings/:userId
 * Update user settings
 */
router.patch('/settings/:userId', authController.updateSettings);

module.exports = router;
