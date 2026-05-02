import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getShop, getProducts } from '../utils/api';
import ProductCard from '../components/ProductCard';
import { Star, MapPin, Clock, Phone, MessageCircle, Truck } from 'lucide-react';
import './ShopDetail.css';

const ShopDetail = () => {
  const { id } = useParams();
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadShop(); }, [id]);

  const loadShop = async () => {
    try {
      const [shopRes, prodRes] = await Promise.all([
        getShop(id),
        getProducts({ shop: id, limit: 50 })
      ]);
      setShop(shopRes.data.shop);
      setProducts(prodRes.data.products || []);
    } catch (err) {
      console.error('Failed to load shop');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loader"><div className="spinner" /></div>;
  if (!shop) return <div className="empty-state"><h3>Shop not found</h3></div>;

  return (
    <div className="shop-detail-page">
      <div className="container">
        <div className="shop-hero glass animate-fade-in">
          <div className="shop-hero-info">
            <div className="shop-hero-badge">{shop.category.replace('-', ' & ')}</div>
            <h1 className="shop-hero-name">{shop.name}</h1>
            <p className="shop-hero-desc">{shop.description}</p>
            <div className="shop-hero-stats">
              <span className="shop-stat-item"><Star size={16} fill="var(--warning)" stroke="var(--warning)" /> {shop.rating.average} ({shop.rating.count} reviews)</span>
              <span className="shop-stat-item"><MapPin size={16} /> {shop.address.street}, {shop.address.city}</span>
              <span className="shop-stat-item"><Clock size={16} /> {shop.estimatedDeliveryTime}</span>
            </div>
            <div className="shop-hero-actions">
              {shop.phone && (
                <a href={`tel:${shop.phone}`} className="btn btn-ghost btn-sm"><Phone size={16} /> Call</a>
              )}
              {shop.whatsapp && (
                <a href={`https://wa.me/91${shop.whatsapp}`} target="_blank" rel="noopener" className="btn btn-secondary btn-sm">
                  <MessageCircle size={16} /> WhatsApp Order
                </a>
              )}
            </div>
          </div>
          <div className="shop-delivery-box">
            <Truck size={20} />
            <div>
              <p className="delivery-label">Delivery Fee: <strong>₹{shop.deliveryFee}</strong></p>
              <p className="delivery-free">Free above ₹{shop.freeDeliveryAbove}</p>
              <p className="delivery-min">Min order: ₹{shop.minOrderAmount}</p>
            </div>
          </div>
        </div>

        <div className="shop-products-section">
          <h2 className="section-title">Products ({products.length})</h2>
          {products.length > 0 ? (
            <div className="products-grid">
              {products.map(p => <ProductCard key={p._id} product={p} shopInfo={shop} />)}
            </div>
          ) : (
            <div className="empty-state"><p>No products available</p></div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShopDetail;
