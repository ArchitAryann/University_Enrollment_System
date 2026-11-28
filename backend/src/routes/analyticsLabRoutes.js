const express = require('express');
const router = express.Router();
const { getReportsList, executeReport } = require('../controllers/analyticsLabController');
const { authenticateToken } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

// Accessible to Educators for institutional reporting
router.use(authenticateToken, authorizeRoles('EDUCATOR'));

router.get('/reports', getReportsList);
router.get('/reports/:id', executeReport);

module.exports = router;
