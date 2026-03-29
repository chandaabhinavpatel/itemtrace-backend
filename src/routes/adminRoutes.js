const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const { verifyFoundItem, approveClaim, rejectClaim, getStats } = require('../controllers/adminController');

router.post('/verify-found', authMiddleware, roleMiddleware, verifyFoundItem);
router.post('/approve-claim', authMiddleware, roleMiddleware, approveClaim);
router.post('/reject-claim', authMiddleware, roleMiddleware, rejectClaim);
router.get('/stats', authMiddleware, roleMiddleware, getStats);

module.exports = router;
