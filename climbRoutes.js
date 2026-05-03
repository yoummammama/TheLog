const express = require('express');
const router = express.Router();
const climbController = require('./climbController');

// Gym endpoints
router.get('/gyms', climbController.getAllGyms);

// Branch endpoints
router.get('/branches/:gymId', climbController.getBranchesByGym);

// Grading endpoints
router.get('/grading/:gymId', climbController.getGradingScalesByGym);

// Climb session endpoints
router.post('/sessions', climbController.createClimbSession);
router.get('/climbs/:userId', climbController.getClimbsByUser);
router.get('/user-sessions/:userId', climbController.getUserSessions);

// Climb log endpoints
router.post('/logs', climbController.createClimbLog);

module.exports = router;
