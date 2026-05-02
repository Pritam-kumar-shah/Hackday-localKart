const express = require('express');
const router = express.Router();
const { getProducts, getNearbyProducts, getProduct, createProduct, updateProduct, deleteProduct } = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');

router.get('/nearby', getNearbyProducts);
router.get('/', getProducts);
router.get('/:id', getProduct);
router.post('/', protect, authorize('shopowner', 'admin'), createProduct);
router.put('/:id', protect, authorize('shopowner', 'admin'), updateProduct);
router.delete('/:id', protect, authorize('shopowner', 'admin'), deleteProduct);

module.exports = router;
