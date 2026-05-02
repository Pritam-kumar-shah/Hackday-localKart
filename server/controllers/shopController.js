const Shop = require('../models/Shop');

// @desc    Get nearby shops based on user location
// @route   GET /api/shops/nearby?lat=xx&lng=xx&radius=xx&category=xx
exports.getNearbyShops = async (req, res) => {
  try {
    const { lat, lng, radius = 5, category } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        message: 'Please provide latitude and longitude'
      });
    }

    const maxDistance = parseInt(radius) * 1000; // Convert km to meters

    const query = {
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: maxDistance
        }
      },
      isActive: true
    };

    if (category && category !== 'all') {
      query.category = category;
    }

    const shops = await Shop.find(query).limit(50);

    // Calculate distance for each shop
    const shopsWithDistance = shops.map(shop => {
      const distance = calculateDistance(
        parseFloat(lat), parseFloat(lng),
        shop.location.coordinates[1], shop.location.coordinates[0]
      );
      return {
        ...shop.toObject(),
        distance: Math.round(distance * 10) / 10, // km, 1 decimal
        estimatedTime: getEstimatedTime(distance)
      };
    });

    res.status(200).json({
      success: true,
      count: shopsWithDistance.length,
      shops: shopsWithDistance
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all shops
// @route   GET /api/shops
exports.getShops = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 20 } = req.query;
    const query = { isActive: true };

    if (category && category !== 'all') {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } }
      ];
    }

    const shops = await Shop.find(query)
      .sort({ 'rating.average': -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Shop.countDocuments(query);

    res.status(200).json({
      success: true,
      count: shops.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      shops
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single shop
// @route   GET /api/shops/:id
exports.getShop = async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id).populate('owner', 'name email');
    if (!shop) {
      return res.status(404).json({
        success: false,
        message: 'Shop not found'
      });
    }

    res.status(200).json({
      success: true,
      shop
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create shop
// @route   POST /api/shops
exports.createShop = async (req, res) => {
  try {
    req.body.owner = req.user._id;
    
    // Set location from lat/lng
    if (req.body.latitude && req.body.longitude) {
      req.body.location = {
        type: 'Point',
        coordinates: [parseFloat(req.body.longitude), parseFloat(req.body.latitude)]
      };
    }

    const shop = await Shop.create(req.body);

    // Update user role to shopowner
    req.user.role = 'shopowner';
    await req.user.save();

    res.status(201).json({
      success: true,
      shop
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update shop
// @route   PUT /api/shops/:id
exports.updateShop = async (req, res) => {
  try {
    let shop = await Shop.findById(req.params.id);
    if (!shop) {
      return res.status(404).json({
        success: false,
        message: 'Shop not found'
      });
    }

    if (shop.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this shop'
      });
    }

    // Update location if coordinates provided
    if (req.body.latitude && req.body.longitude) {
      req.body.location = {
        type: 'Point',
        coordinates: [parseFloat(req.body.longitude), parseFloat(req.body.latitude)]
      };
    }

    shop = await Shop.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      shop
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get my shop (for shopowner)
// @route   GET /api/shops/my/shop
exports.getMyShop = async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user._id });
    if (!shop) {
      return res.status(404).json({
        success: false,
        message: 'You have not registered a shop yet'
      });
    }

    res.status(200).json({
      success: true,
      shop
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Helper: Calculate distance between two points using Haversine formula
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg) {
  return deg * (Math.PI / 180);
}

// Helper: Estimate delivery time based on distance
function getEstimatedTime(distanceKm) {
  if (distanceKm <= 1) return '15-20 min';
  if (distanceKm <= 2) return '20-30 min';
  if (distanceKm <= 5) return '30-45 min';
  if (distanceKm <= 10) return '45-60 min';
  return '60-90 min';
}
