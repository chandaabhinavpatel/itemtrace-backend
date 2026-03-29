const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { createClaim, getClaimStatus, confirmReceipt, submitFeedback } = require('../controllers/claimController');

router.post('/create', authMiddleware, createClaim);
router.get('/status/:id', authMiddleware, getClaimStatus);
router.post('/confirm-receipt/:id', authMiddleware, confirmReceipt);
router.post('/feedback', authMiddleware, submitFeedback);

module.exports = router;
