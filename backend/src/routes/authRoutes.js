/**
 * Authentication Routes
 * API endpoints for user authentication
 */
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');


router.post('/register', authController.register);


router.post('/login', authController.login);


router.get('/profile/:userId', authController.getProfile);


router.patch('/settings/:userId', authController.updateSettings);

module.exports = router;
