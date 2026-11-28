const express = require('express');
const router = express.Router();
const {
  getCollegeSubjects,
  addCollegeSubject,
  updateCollegeSubject,
  deleteCollegeSubject,
  addSyllabusTopic,
  toggleTopic,
  deleteTopic,
  addCollegeAssessment,
  deleteCollegeAssessment,
  updateCollegeAttendance,
} = require('../controllers/collegeTrackerController');
const { authenticateToken } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

router.use(authenticateToken, authorizeRoles('STUDENT'));

router.get('/subjects', getCollegeSubjects);
router.post('/subjects', addCollegeSubject);
router.put('/subjects/:id', updateCollegeSubject);
router.delete('/subjects/:id', deleteCollegeSubject);

// Topics
router.post('/subjects/:id/topics', addSyllabusTopic);
router.put('/topics/:topicId/toggle', toggleTopic);
router.delete('/topics/:topicId', deleteTopic);

// Assessments
router.post('/subjects/:id/assessments', addCollegeAssessment);
router.delete('/assessments/:id', deleteCollegeAssessment);

// Attendance
router.put('/subjects/:id/attendance', updateCollegeAttendance);

module.exports = router;
