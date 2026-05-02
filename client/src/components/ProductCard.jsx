import { useCart } from '../context/CartContext';
import { Star, Plus, Minus, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import './ProductCard.css';

const ProductCard = ({ product, shopInfo }) => {
  const { cartItems, addToCart, updateQuantity, removeFromCart } = useCart();
  const cartItem = cartItems.find(item => item.product._id === product._id);

  const handleAdd = () => {
    const shop = shopInfo || product.shop;
    addToCart(product, shop);
    toast.success(`${product.name} added to cart!`, { icon: '🛒' });
  };

  return (
    <div className="product-card card animate-fade-in">
      {product.discount > 0 && (
        <div className="product-badge badge-danger">{product.discount}% OFF</div>
      )}
      <div className="product-image-wrap">
        <img
          src={product.images?.[0] || `https://placehold.co/300x300/1a1a3e/6c5ce7?text=${encodeURIComponent(product.name.slice(0,10))}`}
          alt={product.name}
          className="product-image"
          loading="lazy"
        />
      </div>
      <div className="product-info">
        {product.shop?.name && (
          <span className="product-shop-name">{product.shop.name}</span>
        )}
        <h3 className="product-name">{product.name}</h3>
        <div className="product-meta">
          {product.rating?.average > 0 && (
            <span className="product-rating">
              <Star size={14} fill="var(--warning)" stroke="var(--warning)" />
              {product.rating.average}
            </span>
          )}
          <span className="product-unit">per {product.unit}</span>
        </div>
        <div className="product-pricing">
          <span className="product-price">₹{product.price}</span>
          {product.mrp > product.price && (
            <span className="product-mrp">₹{product.mrp}</span>
          )}
        </div>
        <div className="product-actions">
          {cartItem ? (
            <div className="quantity-control">
              <button className="qty-btn" onClick={() => updateQuantity(product._id, cartItem.quantity - 1)}>
                <Minus size={16} />
              </button>
              <span className="qty-value">{cartItem.quantity}</span>
              <button className="qty-btn" onClick={() => updateQuantity(product._id, cartItem.quantity + 1)}>
                <Plus size={16} />
              </button>
            </div>
          ) : (
            <button className="btn btn-primary btn-sm add-btn" onClick={handleAdd}>
              <ShoppingBag size={16} /> Add
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
