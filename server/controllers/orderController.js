const Order = require('../models/Order');
const Product = require('../models/Product');
const Shop = require('../models/Shop');

exports.createOrder = async (req, res) => {
  try {
    const { shopId, items, deliveryAddress, paymentMethod, notes } = req.body;
    const shop = await Shop.findById(shopId);
    if (!shop) return res.status(404).json({ success: false, message: 'Shop not found' });

    let subtotal = 0;
    const orderItems = [];
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) return res.status(404).json({ success: false, message: `Product ${item.product} not found` });
      if (product.stock < item.quantity) return res.status(400).json({ success: false, message: `${product.name} is out of stock` });
      subtotal += product.price * item.quantity;
      orderItems.push({ product: product._id, name: product.name, price: product.price, quantity: item.quantity, image: product.images[0] || '' });
      product.stock -= item.quantity;
      await product.save();
    }

    const deliveryFee = subtotal >= shop.freeDeliveryAbove ? 0 : shop.deliveryFee;
    const totalAmount = subtotal + deliveryFee;

    // Calculate distance
    let distance = 0;
    if (deliveryAddress?.location?.coordinates) {
      distance = calcDist(deliveryAddress.location.coordinates[1], deliveryAddress.location.coordinates[0], shop.location.coordinates[1], shop.location.coordinates[0]);
    }

    const order = await Order.create({
      customer: req.user._id, shop: shopId, items: orderItems, deliveryAddress,
      subtotal, deliveryFee, totalAmount, paymentMethod: paymentMethod || 'cod',
      distance: Math.round(distance * 10) / 10, notes,
      statusHistory: [{ status: 'placed', timestamp: new Date() }],
      estimatedDelivery: shop.estimatedDeliveryTime,
      deliveryTracking: {
        shopLocation: { type: 'Point', coordinates: shop.location.coordinates },
        customerLocation: deliveryAddress?.location || { type: 'Point', coordinates: [0, 0] },
        currentLocation: { type: 'Point', coordinates: shop.location.coordinates },
        assignedRider: { name: '', phone: '' },
        trackingUpdates: [{ timestamp: new Date(), message: 'Order placed successfully', location: { type: 'Point', coordinates: shop.location.coordinates } }]
      }
    });

    res.status(201).json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id }).populate('shop', 'name logo phone address location').sort('-createdAt');
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getShopOrders = async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user._id });
    if (!shop) return res.status(404).json({ success: false, message: 'Shop not found' });
    const { status } = req.query;
    const query = { shop: shop._id };
    if (status && status !== 'all') query.orderStatus = status;
    const orders = await Order.find(query).populate('customer', 'name phone').sort('-createdAt');
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status, note, riderName, riderPhone } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    order.orderStatus = status;
    order.statusHistory.push({ status, timestamp: new Date(), note: note || '' });
    if (status === 'delivered') order.paymentStatus = 'paid';

    // Assign rider when out for delivery
    if (status === 'out-for-delivery' && (riderName || riderPhone)) {
      order.deliveryTracking.assignedRider = {
        name: riderName || 'Delivery Partner',
        phone: riderPhone || '9999999999'
      };
      order.deliveryTracking.estimatedArrival = '15-20 min';
      order.deliveryTracking.trackingUpdates.push({
        timestamp: new Date(),
        message: `Rider ${riderName || 'assigned'} is on the way!`,
        location: order.deliveryTracking.shopLocation
      });
    }
    if (status === 'delivered') {
      order.deliveryTracking.currentLocation = order.deliveryTracking.customerLocation;
      order.deliveryTracking.trackingUpdates.push({
        timestamp: new Date(),
        message: 'Order delivered successfully! 🎉',
        location: order.deliveryTracking.customerLocation
      });
    }
    await order.save();
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get order with full tracking details
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('shop', 'name logo phone whatsapp address location')
      .populate('customer', 'name phone');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Simulate delivery tracking (for demo — moves rider towards customer)
// @route   POST /api/orders/:id/simulate
exports.simulateTracking = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.orderStatus !== 'out-for-delivery') {
      return res.json({ success: true, message: 'Order not in delivery', order });
    }

    const shopCoords = order.deliveryTracking.shopLocation.coordinates;
    const custCoords = order.deliveryTracking.customerLocation.coordinates;
    const currCoords = order.deliveryTracking.currentLocation.coordinates;

    // Move 20% closer to customer each time
    const newLng = currCoords[0] + (custCoords[0] - currCoords[0]) * 0.2;
    const newLat = currCoords[1] + (custCoords[1] - currCoords[1]) * 0.2;

    order.deliveryTracking.currentLocation.coordinates = [newLng, newLat];
    order.deliveryTracking.trackingUpdates.push({
      timestamp: new Date(),
      message: 'Rider is moving towards your location',
      location: { type: 'Point', coordinates: [newLng, newLat] }
    });

    // Check if close enough to deliver
    const dist = calcDist(newLat, newLng, custCoords[1], custCoords[0]);
    if (dist < 0.1) {
      order.orderStatus = 'delivered';
      order.paymentStatus = 'paid';
      order.deliveryTracking.currentLocation.coordinates = custCoords;
      order.statusHistory.push({ status: 'delivered', timestamp: new Date(), note: 'Auto-delivered (simulation)' });
      order.deliveryTracking.trackingUpdates.push({
        timestamp: new Date(),
        message: 'Order delivered! 🎉',
        location: { type: 'Point', coordinates: custCoords }
      });
    }

    await order.save();
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

function calcDist(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}
