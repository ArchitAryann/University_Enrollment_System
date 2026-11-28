const express = require('express');
const router = express.Router();
const {
  getAssessmentById,
  submitAttempt,
  createAssessment,
} = require('../controllers/assessmentController');
const { authenticateToken } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

router.get('/:id', authenticateToken, getAssessmentById);
router.post('/:id/attempt', authenticateToken, authorizeRoles('STUDENT'), submitAttempt);
router.post('/', authenticateToken, authorizeRoles('EDUCATOR'), createAssessment);

module.exports = router;
