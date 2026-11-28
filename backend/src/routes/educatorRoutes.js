const express = require('express');
const router = express.Router();
const {
  getEducatorDashboardStats,
  getCourseStudentAnalytics,
  getCourseSessions,
  createSession,
  recordAttendance,
} = require('../controllers/educatorController');
const { authenticateToken } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

router.use(authenticateToken, authorizeRoles('EDUCATOR'));

router.get('/dashboard', getEducatorDashboardStats);
router.get('/courses/:courseId/students', getCourseStudentAnalytics);
router.get('/courses/:courseId/sessions', getCourseSessions);
router.post('/sessions', createSession);
router.post('/sessions/:sessionId/attendance', recordAttendance);

module.exports = router;
