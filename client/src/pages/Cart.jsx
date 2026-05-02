import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import './Cart.css';

const Cart = () => {
  const { cartItems, updateQuantity, removeFromCart, clearCart, cartTotal, cartByShop } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!user) {
      toast.error('Please login to checkout');
      navigate('/login');
      return;
    }
    navigate('/checkout');
  };

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <div className="container">
          <div className="empty-cart animate-scale-in">
            <div className="empty-cart-icon">🛒</div>
            <h2>Your Cart is Empty</h2>
            <p>Looks like you haven't added anything to your cart yet</p>
            <Link to="/products" className="btn btn-primary btn-lg">
              <ShoppingBag size={20} /> Start Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <div className="cart-header animate-fade-in">
          <h1 className="page-title">🛒 Shopping Cart</h1>
          <button className="btn btn-ghost btn-sm" onClick={clearCart}>
            <Trash2 size={16} /> Clear All
          </button>
        </div>

        <div className="cart-layout">
          <div className="cart-items">
            {Object.entries(cartByShop).map(([shopId, { shop, items }]) => (
              <div key={shopId} className="cart-shop-group card animate-fade-in">
                <div className="shop-group-header">
                  <span className="shop-group-name">🏪 {shop?.name || 'Shop'}</span>
                </div>
                {items.map(({ product, quantity }) => (
                  <div key={product._id} className="cart-item">
                    <img src={product.images?.[0] || `https://placehold.co/80x80/1a1a3e/6c5ce7?text=${product.name[0]}`} alt={product.name} className="cart-item-img" />
                    <div className="cart-item-info">
                      <h4>{product.name}</h4>
                      <p className="cart-item-unit">per {product.unit}</p>
                      <p className="cart-item-price">₹{product.price}</p>
                    </div>
                    <div className="cart-item-actions">
                      <div className="quantity-control">
                        <button className="qty-btn" onClick={() => updateQuantity(product._id, quantity - 1)}><Minus size={14} /></button>
                        <span className="qty-value">{quantity}</span>
                        <button className="qty-btn" onClick={() => updateQuantity(product._id, quantity + 1)}><Plus size={14} /></button>
                      </div>
                      <span className="cart-item-total">₹{product.price * quantity}</span>
                      <button className="remove-btn" onClick={() => removeFromCart(product._id)}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="cart-summary card animate-fade-in">
            <h3 className="summary-title">Order Summary</h3>
            <div className="summary-row">
              <span>Items ({cartItems.length})</span>
              <span>₹{cartTotal}</span>
            </div>
            <div className="summary-row">
              <span>Delivery Fee</span>
              <span className="text-success">{cartTotal >= 500 ? 'FREE' : '₹30'}</span>
            </div>
            <div className="summary-divider" />
            <div className="summary-row total">
              <span>Total</span>
              <span>₹{cartTotal + (cartTotal >= 500 ? 0 : 30)}</span>
            </div>
            {cartTotal < 500 && (
              <p className="free-delivery-hint">Add ₹{500 - cartTotal} more for free delivery!</p>
            )}
            <button className="btn btn-primary btn-lg checkout-btn" onClick={handleCheckout}>
              Proceed to Checkout <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
