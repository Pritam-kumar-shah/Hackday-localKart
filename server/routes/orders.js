const express = require('express');
const router = express.Router();
const { createOrder, getMyOrders, getShopOrders, updateOrderStatus, getOrder, simulateTracking } = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, createOrder);
router.get('/my', protect, getMyOrders);
router.get('/shop', protect, authorize('shopowner', 'admin'), getShopOrders);
router.get('/:id', protect, getOrder);
router.put('/:id/status', protect, authorize('shopowner', 'admin'), updateOrderStatus);
router.post('/:id/simulate', protect, authorize('shopowner', 'admin'), simulateTracking);

module.exports = router;
