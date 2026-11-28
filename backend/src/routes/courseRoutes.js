const express = require('express');
const router = express.Router();
const {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  getEducatorCourses,
  addModule,
  addLesson,
  addResource,
} = require('../controllers/courseController');
const { authenticateToken } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

// Public or optionally authenticated browse
router.get('/', (req, res, next) => {
  // If authorization header exists, verify token to provide personalized recommendations
  if (req.headers.authorization) {
    return authenticateToken(req, res, next);
  }
  next();
}, getCourses);

router.get('/educator/my-courses', authenticateToken, authorizeRoles('EDUCATOR'), getEducatorCourses);
router.get('/:id', (req, res, next) => {
  if (req.headers.authorization) {
    return authenticateToken(req, res, next);
  }
  next();
}, getCourseById);

// Educator operations
router.post('/', authenticateToken, authorizeRoles('EDUCATOR'), createCourse);
router.put('/:id', authenticateToken, authorizeRoles('EDUCATOR'), updateCourse);
router.post('/:id/modules', authenticateToken, authorizeRoles('EDUCATOR'), addModule);
router.post('/modules/:moduleId/lessons', authenticateToken, authorizeRoles('EDUCATOR'), addLesson);
router.post('/:id/resources', authenticateToken, authorizeRoles('EDUCATOR'), addResource);

module.exports = router;
