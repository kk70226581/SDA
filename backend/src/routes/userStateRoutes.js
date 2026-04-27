
const express = require('express');
const router = express.Router();
const userStateController = require('../controllers/userStateController');

router.get('/:userId', userStateController.getUserState);
router.patch('/:userId', userStateController.updateUserState);

module.exports = router;
