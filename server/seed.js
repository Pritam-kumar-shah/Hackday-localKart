const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Shop = require('./models/Shop');
const Product = require('./models/Product');

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Shop.deleteMany({});
    await Product.deleteMany({});
    console.log('Cleared existing data');

    // Create users
   const customers = await User.create([
  {
    name: 'Rahul Sharma',
    email: 'rahul@test.com',
    password: 'password123',
    phone: '9876543210',
    role: 'customer',
    addresses: [
      {
        label: 'Home',
        street: 'MP Nagar Zone 2',
        city: 'Bhopal',
        state: 'MP',
        pincode: '462011',
        location: {
          type: 'Point',
          coordinates: [77.4126, 23.2599] // Bhopal center
        },
        isDefault: true
      }
    ]
  },
  {
    name: 'Priya Patel',
    email: 'priya@test.com',
    password: 'password123',
    phone: '9876543211',
    role: 'customer',
    addresses: [
      {
        label: 'Home',
        street: 'Kolar Road',
        city: 'Bhopal',
        state: 'MP',
        pincode: '462042',
        location: {
          type: 'Point',
          coordinates: [77.4870, 23.2010] // Kolar area
        },
        isDefault: true
      }
    ]
  }
]);

    const shopOwners = await User.create([
      { name: 'Amit Kumar', email: 'amit@shop.com', password: 'password123', phone: '9876543220', role: 'shopowner' },
      { name: 'Sunita Devi', email: 'sunita@shop.com', password: 'password123', phone: '9876543221', role: 'shopowner' },
      { name: 'Rajesh Gupta', email: 'rajesh@shop.com', password: 'password123', phone: '9876543222', role: 'shopowner' },
      { name: 'Meena Kumari', email: 'meena@shop.com', password: 'password123', phone: '9876543223', role: 'shopowner' }
    ]);
    console.log('Created users');

    // Create shops (Noida area)
    const shops = await Shop.create([
      {
        owner: shopOwners[0]._id, name: 'Fresh Mart Grocery', description: 'Your daily needs grocery store with fresh produce and household items',
        category: 'grocery', phone: '9876543220', whatsapp: '9876543220',
        address: { street: 'Shop 4, Sector 62 Market', city: 'Noida', state: 'UP', pincode: '201301' },
        location: { type: 'Point', coordinates: [77.3650, 28.6270] },
        deliveryRadius: 5, deliveryFee: 25, freeDeliveryAbove: 500, minOrderAmount: 100,
        rating: { average: 4.5, count: 128 }, isVerified: true,
        tags: ['grocery', 'fresh', 'daily-needs', 'vegetables'], estimatedDeliveryTime: '20-30 min'
      },
      {
        owner: shopOwners[1]._id, name: 'TechZone Electronics', description: 'Latest gadgets, mobile accessories and electronic items at best prices',
        category: 'electronics', phone: '9876543221', whatsapp: '9876543221',
        address: { street: 'Plot 15, Sector 18 Market', city: 'Noida', state: 'UP', pincode: '201301' },
        location: { type: 'Point', coordinates: [77.3260, 28.5700] },
        deliveryRadius: 10, deliveryFee: 40, freeDeliveryAbove: 2000, minOrderAmount: 200,
        rating: { average: 4.2, count: 85 }, isVerified: true,
        tags: ['electronics', 'mobile', 'gadgets', 'accessories'], estimatedDeliveryTime: '30-45 min'
      },
      {
        owner: shopOwners[2]._id, name: 'Royal Bakery & Sweets', description: 'Fresh cakes, pastries, Indian sweets and snacks made with love',
        category: 'bakery', phone: '9876543222', whatsapp: '9876543222',
        address: { street: 'G-7, Atta Market', city: 'Noida', state: 'UP', pincode: '201301' },
        location: { type: 'Point', coordinates: [77.3500, 28.5850] },
        deliveryRadius: 7, deliveryFee: 30, freeDeliveryAbove: 400, minOrderAmount: 150,
        rating: { average: 4.7, count: 210 }, isVerified: true,
        tags: ['bakery', 'sweets', 'cakes', 'pastry'], estimatedDeliveryTime: '25-35 min'
      },
      {
        owner: shopOwners[3]._id, name: 'Green Basket - Fruits & Veggies', description: 'Farm fresh fruits and vegetables delivered to your doorstep',
        category: 'fruits-vegetables', phone: '9876543223', whatsapp: '9876543223',
        address: { street: 'Stall 22, Sector 50 Sabzi Mandi', city: 'Noida', state: 'UP', pincode: '201301' },
        location: { type: 'Point', coordinates: [77.3700, 28.5950] },
        deliveryRadius: 4, deliveryFee: 20, freeDeliveryAbove: 300, minOrderAmount: 80,
        rating: { average: 4.4, count: 156 }, isVerified: true,
        tags: ['fruits', 'vegetables', 'organic', 'fresh'], estimatedDeliveryTime: '15-25 min'
      }
    ]);
    console.log('Created shops');

    // Create products
    const productData = [
      // Fresh Mart Grocery products
      { shop: shops[0]._id, name: 'Tata Salt (1kg)', description: 'Iodized salt for daily cooking', price: 28, mrp: 30, discount: 7, category: 'grocery', unit: 'kg', stock: 200, images: ['https://www.bbassets.com/media/uploads/p/l/241600_9-tata-salt-iodized.jpg','https://www.bbassets.com/media/uploads/p/l/241600_9-tata-salt-iodized.jpg'], tags: ['salt', 'tata', 'kitchen'], isFeatured: true },
      { shop: shops[0]._id, name: 'Fortune Sunflower Oil (1L)', description: 'Refined sunflower oil for healthy cooking', price: 145, mrp: 160, discount: 9, category: 'grocery', unit: 'liter', stock: 100, images: ['https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&q=80'], tags: ['oil', 'cooking', 'sunflower'] },
      { shop: shops[0]._id, name: 'Aashirvaad Atta (5kg)', description: 'Whole wheat flour for soft rotis', price: 265, mrp: 290, discount: 9, category: 'grocery', unit: 'kg', stock: 80, images: ['https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80'], tags: ['atta', 'flour', 'wheat'], isFeatured: true },
      { shop: shops[0]._id, name: 'Amul Butter (500g)', description: 'Creamy and delicious butter', price: 270, mrp: 280, discount: 4, category: 'dairy', unit: 'gram', stock: 50, images: ['https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?w=400&q=80'], tags: ['butter', 'amul', 'dairy'] },
      { shop: shops[0]._id, name: 'Amul Taaza Milk (1L)', description: 'Toned milk for daily consumption', price: 68, mrp: 70, discount: 2, category: 'dairy', unit: 'liter', stock: 150, images: ['https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&q=80'], tags: ['milk', 'amul', 'dairy'] },
      { shop: shops[0]._id, name: 'Britannia Cheese Slices', description: 'Rich and creamy cheese slices', price: 130, mrp: 140, discount: 7, category: 'dairy', unit: 'pack', stock: 40, images: ['https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=400&q=80'], tags: ['cheese', 'britannia', 'dairy'] },
      { shop: shops[0]._id, name: 'Maggi Noodles (Pack of 12)', description: '2-minute noodles family pack', price: 168, mrp: 180, discount: 7, category: 'snacks', unit: 'pack', stock: 120, images: ['https://img.clevup.in/285171/SKU-1700_0-1766584018964.jpg?width=600&format=webp'], tags: ['maggi', 'noodles', 'snacks'], isFeatured: true },
      { shop: shops[0]._id, name: 'Lays Classic Salted (50g)', description: 'Crispy potato chips', price: 20, mrp: 20, discount: 0, category: 'snacks', unit: 'pack', stock: 200, images: ['https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400&q=80'], tags: ['chips', 'lays', 'snacks'] },
      { shop: shops[0]._id, name: 'Britannia Good Day (250g)', description: 'Cashew cookies', price: 45, mrp: 50, discount: 10, category: 'snacks', unit: 'pack', stock: 150, images: ['https://www.bbassets.com/media/uploads/p/l/270729_21-britannia-good-day-cashew-cookies.jpg'], tags: ['biscuits', 'cookies', 'snacks'] },
      { shop: shops[0]._id, name: 'Surf Excel (1kg)', description: 'Top-load washing powder', price: 195, mrp: 220, discount: 11, category: 'household', unit: 'kg', stock: 90, images: ['https://www.haridwarmart.com/wp-content/uploads/2020/12/haridwar-mart-surf-excel-easy-wash.png'], tags: ['detergent', 'washing'] },
      { shop: shops[0]._id, name: 'Lizol Floor Cleaner (1L)', description: 'Disinfectant surface cleaner', price: 185, mrp: 200, discount: 7, category: 'household', unit: 'liter', stock: 60, images: ['https://images.unsplash.com/photo-1585421514738-01798e348b17?w=400&q=80'], tags: ['cleaner', 'lizol', 'household'] },
      { shop: shops[0]._id, name: 'Vim Dishwash Gel (500ml)', description: 'Lemon fresh dishwash gel', price: 105, mrp: 115, discount: 8, category: 'household', unit: 'pack', stock: 80, images: ['https://images.unsplash.com/photo-1584556812952-905ffd0c611a?w=400&q=80'], tags: ['dishwash', 'vim', 'household'] },
      // TechZone Electronics products
      { shop: shops[1]._id, name: 'boAt Airdopes 141', description: 'True wireless earbuds with 42H playtime', price: 1299, mrp: 2990, discount: 57, category: 'electronics', unit: 'piece', stock: 30, images: ['https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&q=80'], tags: ['earbuds', 'boat', 'wireless'], isFeatured: true },
      { shop: shops[1]._id, name: 'Realme 10000mAh Power Bank', description: 'Fast charging power bank with dual USB', price: 899, mrp: 1499, discount: 40, category: 'electronics', unit: 'piece', stock: 25, images: ['https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=400&q=80'], tags: ['powerbank', 'charging'] },
      { shop: shops[1]._id, name: 'Noise ColorFit Smartwatch', description: 'Smartwatch with heart rate monitor', price: 1999, mrp: 3999, discount: 50, category: 'electronics', unit: 'piece', stock: 15, images: ['https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400&q=80'], tags: ['smartwatch', 'watch', 'wearable'] },
      { shop: shops[1]._id, name: 'Phone Tempered Glass (Universal)', description: 'Screen protector for all smartphones', price: 99, mrp: 299, discount: 67, category: 'mobile-accessories', unit: 'piece', stock: 200, images: ['https://www.rhinotech.co.in/cdn/shop/files/Iphone_17_pro.webp?v=1775131248'], tags: ['screen', 'protector', 'mobile'] },
      { shop: shops[1]._id, name: 'USB-C Fast Charger (25W)', description: 'Samsung compatible fast charger', price: 599, mrp: 1199, discount: 50, category: 'mobile-accessories', unit: 'piece', stock: 40, images: ['https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=400&q=80'], tags: ['charger', 'usb', 'fast-charging'], isFeatured: true },
      { shop: shops[1]._id, name: 'Silicone Phone Cover', description: 'Shockproof silicone phone case', price: 199, mrp: 399, discount: 50, category: 'mobile-accessories', unit: 'piece', stock: 100, images: ['https://images.unsplash.com/photo-1541814674753-fb80dfad8e36?w=400&q=80'], tags: ['cover', 'case', 'mobile'] },
      // Royal Bakery products
      { shop: shops[2]._id, name: 'Chocolate Truffle Cake (1kg)', description: 'Rich Belgian chocolate cake with ganache', price: 650, mrp: 750, discount: 13, category: 'bakery', unit: 'kg', stock: 15, images: ['https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&q=80'], tags: ['cake', 'chocolate', 'birthday'], isFeatured: true },
      { shop: shops[2]._id, name: 'Fresh White Bread', description: 'Soft and fresh sandwich bread', price: 40, mrp: 45, discount: 11, category: 'bakery', unit: 'piece', stock: 30, images: ['https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80'], tags: ['bread', 'bakery', 'fresh'] },
      { shop: shops[2]._id, name: 'Choco Chip Cookies (250g)', description: 'Crunchy handmade cookies', price: 150, mrp: 180, discount: 16, category: 'bakery', unit: 'pack', stock: 25, images: ['https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400&q=80'], tags: ['cookies', 'bakery', 'snacks'] },
      { shop: shops[2]._id, name: 'Gulab Jamun (12 pcs)', description: 'Soft and juicy gulab jamun in sugar syrup', price: 180, mrp: 200, discount: 10, category: 'sweets', unit: 'dozen', stock: 30, images: ['https://chittammaruchulu.com/wp-content/uploads/2025/09/Gulab-Jamun-1.png'], tags: ['sweets', 'gulab-jamun', 'indian'] },
      { shop: shops[2]._id, name: 'Rasgulla (1kg)', description: 'Spongy rasgulla soaked in sweet syrup', price: 220, mrp: 250, discount: 12, category: 'sweets', unit: 'kg', stock: 20, images: ['https://www.seema.com/wp-content/uploads/2022/08/Rasgulla.jpg'], tags: ['sweets', 'rasgulla', 'indian'] },
      { shop: shops[2]._id, name: 'Motichoor Ladoo (500g)', description: 'Delicious motichoor ladoo made with pure ghee', price: 160, mrp: 180, discount: 11, category: 'sweets', unit: 'gram', stock: 40, images: ['https://indiashopping.io/cdn/shop/files/MotichurLadoo.webp?v=1737628319&width=1200'], tags: ['sweets', 'ladoo', 'indian'] },
      { shop: shops[2]._id, name: 'Veg Puff (Pack of 6)', description: 'Crispy flaky puff with spiced vegetable filling', price: 120, mrp: 140, discount: 14, category: 'snacks', unit: 'pack', stock: 40, images: ['https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&q=80'], tags: ['puff', 'snack', 'veg'] },
      // Green Basket products
      { shop: shops[3]._id, name: 'Fresh Tomatoes (1kg)', description: 'Farm fresh red tomatoes', price: 40, mrp: 50, discount: 20, category: 'fruits-vegetables', unit: 'kg', stock: 100, images: ['https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400&q=80'], tags: ['tomato', 'vegetable', 'fresh'] },
      { shop: shops[3]._id, name: 'Onion (1kg)', description: 'Fresh onions for daily cooking', price: 35, mrp: 45, discount: 22, category: 'fruits-vegetables', unit: 'kg', stock: 150, images: ['https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=400&q=80'], tags: ['onion', 'vegetable'] },
      { shop: shops[3]._id, name: 'Banana (1 dozen)', description: 'Ripe yellow bananas', price: 50, mrp: 60, discount: 17, category: 'fruits-vegetables', unit: 'dozen', stock: 80, images: ['https://www.shutterstock.com/image-photo/fresh-ripe-yellow-bananas-stacked-260nw-2714551485.jpg'], tags: ['banana', 'fruit', 'fresh'], isFeatured: true },
      { shop: shops[3]._id, name: 'Potato (1kg)', description: 'Fresh potatoes for all recipes', price: 30, mrp: 35, discount: 14, category: 'fruits-vegetables', unit: 'kg', stock: 200, images: ['https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&q=80'], tags: ['potato', 'vegetable'] },
      { shop: shops[3]._id, name: 'Apple Shimla (1kg)', description: 'Fresh Shimla apples, sweet and crunchy', price: 180, mrp: 220, discount: 18, category: 'fruits-vegetables', unit: 'kg', stock: 60, images: ['https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=400&q=80'], tags: ['apple', 'fruit', 'shimla'], isFeatured: true },
      { shop: shops[3]._id, name: 'Fresh Oranges (1kg)', description: 'Juicy and sweet oranges', price: 90, mrp: 120, discount: 25, category: 'fruits-vegetables', unit: 'kg', stock: 50, images: ['https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?w=400&q=80'], tags: ['orange', 'fruit', 'fresh'] },
      { shop: shops[3]._id, name: 'Green Grapes (500g)', description: 'Sweet seedless green grapes', price: 80, mrp: 100, discount: 20, category: 'fruits-vegetables', unit: 'pack', stock: 40, images: ['https://images.unsplash.com/photo-1596363505729-4190a9506133?w=400&q=80'], tags: ['grapes', 'fruit', 'green'] },
      { shop: shops[3]._id, name: 'Alphonso Mango (1 dozen)', description: 'Premium quality Alphonso mangoes', price: 600, mrp: 800, discount: 25, category: 'fruits-vegetables', unit: 'dozen', stock: 30, images: ['https://images.unsplash.com/photo-1553279768-865429fa0078?w=400&q=80'], tags: ['mango', 'fruit', 'alphonso'], isFeatured: true },
      { shop: shops[3]._id, name: 'Carrot (1kg)', description: 'Crunchy red carrots', price: 40, mrp: 50, discount: 20, category: 'fruits-vegetables', unit: 'kg', stock: 90, images: ['https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400&q=80'], tags: ['carrot', 'vegetable', 'salad'] },
      { shop: shops[3]._id, name: 'Fresh Cabbage (1 pc)', description: 'Fresh green cabbage', price: 30, mrp: 40, discount: 25, category: 'fruits-vegetables', unit: 'piece', stock: 60, images: ['	https://hub.suttons.co.uk/wp-content/uploads/2025/01/suttons.cabbage.sunta_.jpg'], tags: ['cabbage', 'vegetable', 'green'] },
      { shop: shops[3]._id, name: 'Green Capsicum (500g)', description: 'Fresh crisp green capsicum', price: 50, mrp: 60, discount: 16, category: 'fruits-vegetables', unit: 'pack', stock: 70, images: ['	https://livekarts.in/wp-content/uploads/2021/05/hybrid-green-capsicum-500x500-1.jpg'], tags: ['capsicum', 'vegetable', 'bell-pepper'] },
      { shop: shops[3]._id, name: 'Cauliflower (1 pc)', description: 'Fresh white cauliflower', price: 40, mrp: 50, discount: 20, category: 'fruits-vegetables', unit: 'piece', stock: 50, images: ['https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Chou-fleur_02.jpg/500px-Chou-fleur_02.jpg'], tags: ['cauliflower', 'vegetable', 'gobi'] },
    ];

    await Product.insertMany(productData);
    console.log('Created products');
    console.log('\n✅ Database seeded successfully!');
    console.log('\n📧 Test Accounts:');
    console.log('  Customer: rahul@test.com / password123');
    console.log('  Shop Owner: amit@shop.com / password123');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error.message);
    process.exit(1);
  }
};

seedDB();
