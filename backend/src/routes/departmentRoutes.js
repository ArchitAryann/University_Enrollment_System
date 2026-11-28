const express = require('express');
const router = express.Router();
const {
  getAllDepartments,
  getInstructors,
  getSystemStats,
} = require('../controllers/departmentController');
const { authenticateToken } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

router.get('/', authenticateToken, getAllDepartments);
router.get('/instructors', authenticateToken, authorizeRoles('ADMIN'), getInstructors);
router.get('/stats', authenticateToken, authorizeRoles('ADMIN'), getSystemStats);

module.exports = router;
