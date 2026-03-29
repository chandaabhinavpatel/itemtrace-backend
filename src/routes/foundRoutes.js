const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { createFoundItem, getFoundItems, getFoundItemById } = require('../controllers/foundController');

router.post('/create', authMiddleware, createFoundItem);
router.get('/', getFoundItems);
router.get('/:id', getFoundItemById);

module.exports = router;
