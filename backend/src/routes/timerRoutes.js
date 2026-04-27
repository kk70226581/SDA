
const express = require('express');
const router = express.Router();
const timerController = require('../controllers/timerController');


router.get('/:userId/status', timerController.getTimerStatus);


router.post('/:userId/start', timerController.startTimer);

router.post('/:userId/pause', timerController.pauseTimer);


router.post('/:userId/resume', timerController.resumeTimer);


router.post('/:userId/reset', timerController.resetTimer);


router.post('/:userId/tick', timerController.tickTimer);


router.get('/:userId/stats', timerController.getTimerStats);

module.exports = router;
