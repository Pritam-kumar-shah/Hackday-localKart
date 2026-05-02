const Product = require('../models/Product');
const Shop = require('../models/Shop');

exports.getProducts = async (req, res) => {
  try {
    const { shop, category, search, minPrice, maxPrice, sort = '-createdAt', page = 1, limit = 20, featured } = req.query;
    const query = { isAvailable: true };
    if (shop) query.shop = shop;
    if (category && category !== 'all') query.category = category;
    if (featured === 'true') query.isFeatured = true;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } }
      ];
    }
    const products = await Product.find(query)
      .populate('shop', 'name location address rating')
      .sort(sort).skip((page - 1) * limit).limit(parseInt(limit));
    const total = await Product.countDocuments(query);
    res.json({ success: true, count: products.length, total, totalPages: Math.ceil(total / limit), products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getNearbyProducts = async (req, res) => {
  try {
    const { lat, lng, radius = 5, category, search, page = 1, limit = 20 } = req.query;
    if (!lat || !lng) return res.status(400).json({ success: false, message: 'Provide lat/lng' });
    const nearbyShops = await Shop.find({
      location: { $near: { $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] }, $maxDistance: parseInt(radius) * 1000 } },
      isActive: true
    }).select('_id');
    const shopIds = nearbyShops.map(s => s._id);
    const query = { shop: { $in: shopIds }, isAvailable: true };
    if (category && category !== 'all') query.category = category;
    if (search) query.$or = [{ name: { $regex: search, $options: 'i' } }, { tags: { $regex: search, $options: 'i' } }];
    const products = await Product.find(query)
      .populate('shop', 'name location address rating deliveryFee freeDeliveryAbove estimatedDeliveryTime')
      .sort('-isFeatured -rating.average').skip((page - 1) * limit).limit(parseInt(limit));
    const total = await Product.countDocuments(query);
    res.json({ success: true, count: products.length, total, nearbyShopsCount: shopIds.length, products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('shop', 'name phone whatsapp address location rating deliveryFee freeDeliveryAbove estimatedDeliveryTime');
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user._id });
    if (!shop) return res.status(404).json({ success: false, message: 'Register a shop first' });
    req.body.shop = shop._id;
    if (req.body.mrp && req.body.price) req.body.discount = Math.round(((req.body.mrp - req.body.price) / req.body.mrp) * 100);
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    let product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    const shop = await Shop.findById(product.shop);
    if (shop.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Not authorized' });
    if (req.body.mrp && req.body.price) req.body.discount = Math.round(((req.body.mrp - req.body.price) / req.body.mrp) * 100);
    product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    const shop = await Shop.findById(product.shop);
    if (shop.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Not authorized' });
    await product.deleteOne();
    res.json({ success: true, message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
