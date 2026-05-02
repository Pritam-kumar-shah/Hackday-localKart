import { Link } from 'react-router-dom';
import { Star, MapPin, Clock, Truck } from 'lucide-react';
import './ShopCard.css';

const ShopCard = ({ shop }) => {
  const categoryIcons = {
    'grocery': '🛒', 'electronics': '📱', 'clothing': '👕', 'pharmacy': '💊',
    'bakery': '🍰', 'restaurant': '🍽️', 'hardware': '🔧', 'stationery': '📝',
    'fruits-vegetables': '🥬', 'dairy': '🥛', 'meat-fish': '🥩', 'sweets': '🍬',
    'cosmetics': '💄', 'mobile-accessories': '🔌', 'general-store': '🏪', 'other': '🏬'
  };

  return (
    <Link to={`/shop/${shop._id}`} className="shop-card card animate-fade-in">
      <div className="shop-card-header">
        <div className="shop-icon">{categoryIcons[shop.category] || '🏪'}</div>
        {shop.isVerified && <span className="verified-badge">✓ Verified</span>}
      </div>
      <div className="shop-card-body">
        <h3 className="shop-name">{shop.name}</h3>
        <p className="shop-category">{shop.category.replace('-', ' & ')}</p>
        <p className="shop-description">{shop.description}</p>

        <div className="shop-stats">
          <div className="shop-stat">
            <Star size={14} fill="var(--warning)" stroke="var(--warning)" />
            <span>{shop.rating?.average || 0}</span>
            <span className="stat-label">({shop.rating?.count || 0})</span>
          </div>
          {shop.distance !== undefined && (
            <div className="shop-stat">
              <MapPin size={14} />
              <span>{shop.distance} km</span>
            </div>
          )}
          <div className="shop-stat">
            <Clock size={14} />
            <span>{shop.estimatedDeliveryTime || shop.estimatedTime}</span>
          </div>
        </div>

        <div className="shop-delivery-info">
          <Truck size={14} />
          <span>
            {shop.deliveryFee === 0 ? 'Free Delivery' : `₹${shop.deliveryFee} delivery`}
            {shop.freeDeliveryAbove > 0 && ` • Free above ₹${shop.freeDeliveryAbove}`}
          </span>
        </div>
      </div>
    </Link>
  );
};

export default ShopCard;
