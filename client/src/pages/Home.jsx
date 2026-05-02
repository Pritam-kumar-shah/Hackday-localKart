import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLocation } from '../context/LocationContext';
import { getNearbyShops, getProducts } from '../utils/api';
import ProductCard from '../components/ProductCard';
import ShopCard from '../components/ShopCard';
import { MapPin, ArrowRight, Store, Zap, Truck, Shield, Search, ChevronRight } from 'lucide-react';
import './Home.css';

const categories = [
  { id: 'grocery', name: 'Grocery', icon: '🛒' },
  { id: 'fruits-vegetables', name: 'Fruits & Veggies', icon: '🥬' },
  { id: 'dairy', name: 'Dairy', icon: '🥛' },
  { id: 'bakery', name: 'Bakery', icon: '🍰' },
  { id: 'electronics', name: 'Electronics', icon: '📱' },
  { id: 'pharmacy', name: 'Pharmacy', icon: '💊' },
  { id: 'sweets', name: 'Sweets', icon: '🍬' },
  { id: 'clothing', name: 'Clothing', icon: '👕' },
];

const Home = () => {
  const { location, requestLocation } = useLocation();
  const [nearbyShops, setNearbyShops] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [location]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (location) {
        const shopRes = await getNearbyShops(location.lat, location.lng, 10);
        setNearbyShops(shopRes.data.shops || []);
      }
      const prodRes = await getProducts({ featured: 'true', limit: 8 });
      setFeaturedProducts(prodRes.data.products || []);
    } catch (err) {
      console.log('Loading with demo data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-content">
          <div className="hero-text animate-slide-up">
            <div className="hero-badge">
              <Zap size={14} /> Hyperlocal Delivery Platform
            </div>
            <h1 className="hero-title">
              Order from <span className="gradient-text">Nearby Shops</span>
              <br />Get <span className="gradient-text-alt">Fast Delivery</span>
            </h1>
            <p className="hero-subtitle">
              Discover local shops near you. Fresh products, quick delivery, 
              and support your local businesses. 🇮🇳
            </p>
            <div className="hero-actions">
              <button className="btn btn-primary btn-lg" onClick={requestLocation}>
                <MapPin size={20} /> Find Nearby Shops
              </button>
              <Link to="/products" className="btn btn-outline btn-lg">
                Browse Products <ArrowRight size={18} />
              </Link>
            </div>
            <div className="hero-stats">
              <div className="hero-stat">
                <span className="stat-number">500+</span>
                <span className="stat-text">Local Shops</span>
              </div>
              <div className="hero-stat-divider" />
              <div className="hero-stat">
                <span className="stat-number">10K+</span>
                <span className="stat-text">Products</span>
              </div>
              <div className="hero-stat-divider" />
              <div className="hero-stat">
                <span className="stat-number">30 min</span>
                <span className="stat-text">Avg Delivery</span>
              </div>
            </div>
          </div>
          <div className="hero-visual animate-fade-in">
            <div className="hero-card-stack">
              <div className="floating-card fc-1 glass">
                <span>🛒</span> Fresh Mart — 0.8 km
              </div>
              <div className="floating-card fc-2 glass">
                <span>🍰</span> Royal Bakery — 1.2 km
              </div>
              <div className="floating-card fc-3 glass">
                <span>📱</span> TechZone — 2.1 km
              </div>
              <div className="hero-map-placeholder">
                <MapPin size={48} className="map-pin-icon" />
                <div className="pulse-ring" />
                <div className="pulse-ring ring-2" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="container">
          <div className="features-grid">
            <div className="feature-card glass animate-fade-in">
              <div className="feature-icon"><MapPin size={24} /></div>
              <h3>Nearby Shops</h3>
              <p>Find shops closest to you for the fastest delivery possible</p>
            </div>
            <div className="feature-card glass animate-fade-in" style={{animationDelay: '0.1s'}}>
              <div className="feature-icon"><Truck size={24} /></div>
              <h3>Fast Delivery</h3>
              <p>Get your orders delivered in 15-45 minutes from local shops</p>
            </div>
            <div className="feature-card glass animate-fade-in" style={{animationDelay: '0.2s'}}>
              <div className="feature-icon"><Shield size={24} /></div>
              <h3>Secure Payments</h3>
              <p>Pay via COD, UPI, or online — safe and secure transactions</p>
            </div>
            <div className="feature-card glass animate-fade-in" style={{animationDelay: '0.3s'}}>
              <div className="feature-icon"><Store size={24} /></div>
              <h3>Support Local</h3>
              <p>Help your neighborhood shops grow by ordering locally</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Shop by Category</h2>
            <Link to="/products" className="section-link">View All <ChevronRight size={16} /></Link>
          </div>
          <div className="categories-grid">
            {categories.map((cat, i) => (
              <Link
                key={cat.id}
                to={`/products?category=${cat.id}`}
                className="category-card animate-fade-in"
                style={{animationDelay: `${i * 0.05}s`}}
              >
                <span className="category-icon">{cat.icon}</span>
                <span className="category-name">{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Nearby Shops */}
      {nearbyShops.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-header">
              <h2 className="section-title">🏪 Nearby Shops</h2>
              <Link to="/shops" className="section-link">View All <ChevronRight size={16} /></Link>
            </div>
            <div className="shops-grid">
              {nearbyShops.slice(0, 4).map(shop => (
                <ShopCard key={shop._id} shop={shop} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-header">
              <h2 className="section-title">⭐ Featured Products</h2>
              <Link to="/products" className="section-link">View All <ChevronRight size={16} /></Link>
            </div>
            <div className="products-grid">
              {featuredProducts.map(product => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card glass">
            <h2>🏪 Own a Local Shop?</h2>
            <p>Register your shop on LocalKart and reach thousands of customers in your area</p>
            <Link to="/register" className="btn btn-secondary btn-lg">
              Register Your Shop <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <span className="brand-text">Local<span className="brand-highlight">Kart</span></span>
            <p>Empowering local businesses with technology</p>
          </div>
          <div className="footer-links">
            <Link to="/shops">Shops</Link>
            <Link to="/products">Products</Link>
            <Link to="/cart">Cart</Link>
            <Link to="/login">Login</Link>
          </div>
          <p className="footer-copy">© 2024 LocalKart. Made with ❤️ in India</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
