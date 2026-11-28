const express = require('express');
const router = express.Router();
const {
  checkEligibility,
  enroll,
  getMyEnrolledCourses,
  markLessonComplete,
  dropCourse,
} = require('../controllers/enrollmentController');
const { authenticateToken } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

router.post('/validate', authenticateToken, authorizeRoles('STUDENT'), checkEligibility);
router.post('/enroll', authenticateToken, authorizeRoles('STUDENT'), enroll);
router.get('/my-courses', authenticateToken, authorizeRoles('STUDENT'), getMyEnrolledCourses);
router.post('/lessons/:lessonId/complete', authenticateToken, authorizeRoles('STUDENT'), markLessonComplete);
router.delete('/:courseId', authenticateToken, authorizeRoles('STUDENT'), dropCourse);

module.exports = router;
