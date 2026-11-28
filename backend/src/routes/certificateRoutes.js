const express = require('express');
const router = express.Router();
const { getMyCertificates, getCertificateByCode } = require('../controllers/certificateController');
const { authenticateToken } = require('../middlewares/authMiddleware');

router.get('/my', authenticateToken, getMyCertificates);
router.get('/:code', getCertificateByCode); // Public verification

module.exports = router;
