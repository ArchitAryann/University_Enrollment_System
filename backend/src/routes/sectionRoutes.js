const express = require('express');
const router = express.Router();
const {
  getSections,
  createSection,
  getSectionRoster,
} = require('../controllers/sectionController');
const { authenticateToken } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

router.get('/', authenticateToken, getSections);
router.get('/:id/roster', authenticateToken, authorizeRoles('INSTRUCTOR', 'ADMIN'), getSectionRoster);
router.post('/', authenticateToken, authorizeRoles('ADMIN'), createSection);

module.exports = router;
