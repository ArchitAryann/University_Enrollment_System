const express = require('express');
const router = express.Router();
const {
  getStudentDashboardAnalytics,
  getCalendarEvents,
  addCalendarEvent,
  deleteCalendarEvent,
} = require('../controllers/studentAnalyticsController');
const { authenticateToken } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

router.use(authenticateToken, authorizeRoles('STUDENT'));

router.get('/analytics', getStudentDashboardAnalytics);
router.get('/calendar', getCalendarEvents);
router.post('/calendar', addCalendarEvent);
router.delete('/calendar/:id', deleteCalendarEvent);

module.exports = router;
