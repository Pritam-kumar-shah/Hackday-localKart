const { getModel } = require('../config/gemini');
const Product = require('../models/Product');
const Shop = require('../models/Shop');

// @desc    AI-powered natural language to cart
// @route   POST /api/ai/smart-cart
// User says "mango 2kg, 1 liter milk, bread" → returns matching products with quantities
exports.smartCart = async (req, res) => {
  try {
    const { message, lat, lng } = req.body;

    if (!message) {
      return res.status(400).json({ success: false, message: 'Please provide a message' });
    }

    // Step 1: Get available products (from nearby shops if location provided)
    let products;
    if (lat && lng) {
      const nearbyShops = await Shop.find({
        location: {
          $near: {
            $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
            $maxDistance: 10000
          }
        },
        isActive: true
      }).select('_id');
      
      const shopIds = nearbyShops.map(s => s._id);
      
      if (shopIds.length > 0) {
        products = await Product.find({ shop: { $in: shopIds }, isAvailable: true })
          .populate('shop', 'name')
          .limit(200);
      } else {
        // Fallback to all products if no nearby shops found (useful for demo)
        products = await Product.find({ isAvailable: true })
          .populate('shop', 'name')
          .limit(200);
      }
    } else {
      products = await Product.find({ isAvailable: true })
        .populate('shop', 'name')
        .limit(200);
    }

    // Step 2: Create product catalog for Gemini
    const catalog = products.map(p => ({
      id: p._id.toString(),
      name: p.name,
      price: p.price,
      mrp: p.mrp,
      unit: p.unit,
      category: p.category,
      stock: p.stock,
      shop: p.shop?.name || '',
      shopId: p.shop?._id?.toString() || ''
    }));

    const model = getModel();

    if (!model) {
      // Fallback: keyword-based matching when no API key
      const results = keywordMatch(message, products);
      return res.json({
        success: true,
        aiPowered: false,
        message: 'Matched using keyword search (add Gemini API key for AI)',
        items: results
      });
    }

    const prompt = `You are a smart shopping assistant for an Indian local grocery/e-commerce platform called LocalKart.

The customer said: "${message}"

Here is the product catalog (JSON):
${JSON.stringify(catalog, null, 0)}

Your task:
1. Understand what the customer wants to buy (items + quantities)
2. Match each requested item to the BEST matching product from the catalog
3. Determine the quantity they want

IMPORTANT RULES:
- Match products by name similarity (e.g., "mango" matches "Fresh Mango (1kg)")
- If customer says "2kg mango", find the mango product and set quantity=2
- If customer says "1 liter milk", find milk product and set quantity=1
- If customer says "bread", find bread product, quantity=1
- If no exact match exists, find the closest alternative
- Only return products that exist in the catalog
- Return valid JSON only, no markdown

Return JSON array format:
[
  {
    "productId": "catalog_id_here",
    "name": "product name from catalog",
    "quantity": 2,
    "price": 50,
    "unit": "kg",
    "shop": "shop name",
    "shopId": "shop_id",
    "matchConfidence": "high/medium/low",
    "userRequest": "what the user asked for this item"
  }
]

If nothing matches, return empty array [].`;

    let responseText = '';
    try {
      const result = await model.generateContent(prompt);
      responseText = result.response.text();
    } catch (apiErr) {
      console.error('Gemini API error, falling back to keyword search:', apiErr.message);
      const results = keywordMatch(message, products);
      return res.json({
        success: true,
        aiPowered: false,
        message: 'AI unavailable, used smart keyword search',
        items: results
      });
    }

    // Parse the JSON from Gemini response
    let parsedItems = [];
    try {
      const jsonMatch = responseText.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        parsedItems = JSON.parse(jsonMatch[0]);
      }
    } catch (parseErr) {
      console.error('Gemini parse error:', parseErr);
      // Fallback to keyword matching
      const results = keywordMatch(message, products);
      return res.json({
        success: true,
        aiPowered: false,
        message: 'AI parsing failed, used keyword search',
        items: results
      });
    }

    // Step 4: Validate and enrich with full product data
    const validatedItems = [];
    for (const item of parsedItems) {
      const product = products.find(p => p._id.toString() === item.productId);
      if (product) {
        validatedItems.push({
          product: {
            _id: product._id,
            name: product.name,
            price: product.price,
            mrp: product.mrp,
            unit: product.unit,
            category: product.category,
            images: product.images,
            stock: product.stock,
            discount: product.discount
          },
          shop: {
            _id: product.shop?._id,
            name: product.shop?.name
          },
          quantity: Math.min(item.quantity || 1, product.stock),
          matchConfidence: item.matchConfidence || 'medium',
          userRequest: item.userRequest || message
        });
      }
    }

    res.json({
      success: true,
      aiPowered: true,
      message: `Found ${validatedItems.length} items matching your request`,
      items: validatedItems,
      originalMessage: message
    });

  } catch (error) {
    console.error('AI Smart Cart Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    AI chat for product recommendations
// @route   POST /api/ai/chat
exports.aiChat = async (req, res) => {
  try {
    const { message, context } = req.body;
    const model = getModel();

    if (!model) {
      return res.json({
        success: true,
        reply: 'AI chat requires a Gemini API key. Please add your key in the .env file to enable smart shopping assistance! 🤖'
      });
    }

    const prompt = `You are LocalKart's friendly AI shopping assistant for Indian local businesses. 
You help customers with:
- Finding products
- Suggesting recipes and needed ingredients
- Answering about delivery, prices, etc.
- Local business recommendations

Keep responses short (2-3 sentences), friendly, and in Hinglish (mix of Hindi & English) when appropriate.
Use emojis. Be helpful.

${context ? `Context: ${context}` : ''}
Customer: ${message}

Respond naturally:`;

    const result = await model.generateContent(prompt);
    const reply = result.response.text();

    res.json({ success: true, reply });
  } catch (error) {
    console.error('AI Chat Error:', error.message);
    res.json({ 
      success: true, 
      reply: 'Sorry, I am currently facing some technical issues connecting to my AI brain. Please try again later! 🤖'
    });
  }
};

// Keyword-based fallback matching
function keywordMatch(message, products) {
  const words = message.toLowerCase().split(/[\s,]+/).filter(w => w.length > 1);
  const results = [];
  const quantityRegex = /(\d+)\s*(kg|liter|litre|l|ml|gram|g|dozen|pack|pcs|piece)/gi;
  const quantities = {};

  // Extract quantities from message
  let match;
  while ((match = quantityRegex.exec(message.toLowerCase())) !== null) {
    quantities[match[2].replace('litre', 'liter')] = parseInt(match[1]);
  }

  for (const product of products) {
    const pName = product.name.toLowerCase();
    const pTags = (product.tags || []).join(' ').toLowerCase();
    const searchText = pName + ' ' + pTags;

    let score = 0;
    let matchedWord = '';
    for (const word of words) {
      if (searchText.includes(word) && !['kg', 'liter', 'ml', 'gram', 'pack', 'dozen', 'piece', 'pcs', '1', '2', '3', '4', '5'].includes(word)) {
        score++;
        matchedWord = word;
      }
    }

    if (score > 0) {
      let qty = 1;
      // Try to find quantity from message
      for (const [unit, amount] of Object.entries(quantities)) {
        qty = amount;
        break;
      }
      // Check for plain number before product name
      const numMatch = message.toLowerCase().match(new RegExp(`(\\d+)\\s*(?:${matchedWord})`));
      if (numMatch) qty = parseInt(numMatch[1]);

      results.push({
        product: {
          _id: product._id,
          name: product.name,
          price: product.price,
          mrp: product.mrp,
          unit: product.unit,
          category: product.category,
          images: product.images,
          stock: product.stock,
          discount: product.discount
        },
        shop: { _id: product.shop?._id, name: product.shop?.name },
        quantity: Math.min(qty, product.stock),
        matchConfidence: score >= 2 ? 'high' : 'medium',
        userRequest: message
      });
    }
  }

  // Sort by confidence and return top results
  return results.slice(0, 10);
}
