const express = require('express');
const router = express.Router();
const {
  submitGrade,
  getStudentTranscript,
} = require('../controllers/gradeController');
const { authenticateToken } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

// Submit/modify student grade (Instructor or Admin)
router.post('/submit', authenticateToken, authorizeRoles('INSTRUCTOR', 'ADMIN'), submitGrade);

// Student views own transcript
router.get('/my-transcript', authenticateToken, authorizeRoles('STUDENT'), getStudentTranscript);

// Admin or Instructor views specific student transcript
router.get('/student/:studentId', authenticateToken, authorizeRoles('INSTRUCTOR', 'ADMIN'), getStudentTranscript);

module.exports = router;
