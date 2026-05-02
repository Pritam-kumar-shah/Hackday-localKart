const express = require('express');
const router = express.Router();
const { getNearbyShops, getShops, getShop, createShop, updateShop, getMyShop } = require('../controllers/shopController');
const { protect, authorize } = require('../middleware/auth');

router.get('/nearby', getNearbyShops);
router.get('/', getShops);
router.get('/my/shop', protect, authorize('shopowner', 'admin'), getMyShop);
router.get('/:id', getShop);
router.post('/', protect, createShop);
router.put('/:id', protect, authorize('shopowner', 'admin'), updateShop);

module.exports = router;
