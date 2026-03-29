const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { createLostItem, getLostItems, getLostItemById } = require('../controllers/lostController');

router.post('/create', authMiddleware, createLostItem);
router.get('/', getLostItems);
router.get('/:id', getLostItemById);

module.exports = router;
