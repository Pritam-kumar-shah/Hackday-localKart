const express = require('express');
const router = express.Router();
const { smartCart, aiChat } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.post('/smart-cart', smartCart);
router.post('/chat', aiChat);

module.exports = router;
