/**
 * User State Routes
 * Stores durable app progress while active timer ticks stay local-only
 */
const express = require('express');
const router = express.Router();
const userStateController = require('../controllers/userStateController');

router.get('/:userId', userStateController.getUserState);
router.patch('/:userId', userStateController.updateUserState);

module.exports = router;
