import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLocation } from '../context/LocationContext';
import { createOrder } from '../utils/api';
import { MapPin, CreditCard, Banknote, Smartphone } from 'lucide-react';
import toast from 'react-hot-toast';
import './Checkout.css';

const Checkout = () => {
  const { cartItems, cartTotal, cartByShop, clearCart } = useCart();
  const { user } = useAuth();
  const { location: userLoc } = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [payment, setPayment] = useState('cod');
  const [address, setAddress] = useState({
    street: user?.addresses?.[0]?.street || '',
    city: user?.addresses?.[0]?.city || '',
    state: user?.addresses?.[0]?.state || 'UP',
    pincode: user?.addresses?.[0]?.pincode || '',
  });
  const [notes, setNotes] = useState('');
  const [detectingLoc, setDetectingLoc] = useState(false);

  const handleDetectLocation = () => {
    setDetectingLoc(true);
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      setDetectingLoc(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await res.json();
          if (data && data.address) {
            setAddress({
              street: data.address.road || data.address.suburb || data.display_name.split(',')[0],
              city: data.address.city || data.address.town || data.address.county || '',
              state: data.address.state || '',
              pincode: data.address.postcode || '',
            });
            toast.success('Location detected successfully!');
          }
        } catch (error) {
          toast.error('Could not fetch address. Please enter manually.');
        } finally {
          setDetectingLoc(false);
        }
      },
      (error) => {
        toast.error('Location access denied');
        setDetectingLoc(false);
      }
    );
  };

  const getDistance = (lat1, lon1, lat2, lon2) => {
    if (!lat1 || !lon1 || !lat2 || !lon2) return 0;
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  };

  let deliveryFee = 0;
  let totalDistance = 0;
  
  Object.values(cartByShop).forEach(({ shop, items }) => {
    let shopDist = 0;
    if (userLoc && shop?.location?.coordinates) {
      shopDist = getDistance(userLoc.lat, userLoc.lng, shop.location.coordinates[1], shop.location.coordinates[0]);
    }
    totalDistance += shopDist;
    
    const shopTotal = items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    let fee = shop?.deliveryFee || 30;
    if (shopDist > 0) fee += Math.round(shopDist * 10); // ₹10 per km
    
    if (shopTotal >= (shop?.freeDeliveryAbove || 500)) {
      fee = 0;
    }
    deliveryFee += fee;
  });

  const total = cartTotal + deliveryFee;

  const handleOrder = async () => {
    if (!address.street || !address.city || !address.pincode) {
      toast.error('Please fill delivery address');
      return;
    }
    setLoading(true);
    try {
      for (const [shopId, { items }] of Object.entries(cartByShop)) {
        await createOrder({
          shopId,
          items: items.map(i => ({ product: i.product._id, quantity: i.quantity })),
          deliveryAddress: {
            ...address,
            location: userLoc ? { type: 'Point', coordinates: [userLoc.lng, userLoc.lat] } : undefined
          },
          paymentMethod: payment,
          notes
        });
      }
      clearCart();
      toast.success('Order placed successfully! 🎉');
      navigate('/orders');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) { navigate('/cart'); return null; }

  return (
    <div className="checkout-page">
      <div className="container">
        <h1 className="page-title animate-fade-in">📦 Checkout</h1>
        <div className="checkout-layout">
          <div className="checkout-forms">
            <div className="checkout-section card animate-fade-in">
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                <h3><MapPin size={18} /> Delivery Address</h3>
                <button 
                  className="btn btn-outline btn-sm" 
                  onClick={handleDetectLocation} 
                  disabled={detectingLoc}
                  style={{borderColor:'var(--primary)', color:'var(--primary)'}}
                >
                  {detectingLoc ? 'Detecting...' : '📍 Auto Detect'}
                </button>
              </div>
              <div className="form-grid" style={{marginTop:'15px'}}>
                <div className="input-group" style={{gridColumn: '1/-1'}}>
                  <label>Street Address</label>
                  <input className="input-field" placeholder="House/Flat no, Street" value={address.street} onChange={e => setAddress({...address, street: e.target.value})} />
                </div>
                <div className="input-group"><label>City</label><input className="input-field" value={address.city} onChange={e => setAddress({...address, city: e.target.value})} /></div>
                <div className="input-group"><label>State</label><input className="input-field" value={address.state} onChange={e => setAddress({...address, state: e.target.value})} /></div>
                <div className="input-group"><label>Pincode</label><input className="input-field" value={address.pincode} onChange={e => setAddress({...address, pincode: e.target.value})} /></div>
              </div>
            </div>

            <div className="checkout-section card animate-fade-in">
              <h3><CreditCard size={18} /> Payment Method</h3>
              <div className="payment-options">
                <label className={`payment-option ${payment === 'cod' ? 'active' : ''}`}>
                  <input type="radio" name="payment" value="cod" checked={payment === 'cod'} onChange={e => setPayment(e.target.value)} />
                  <Banknote size={20} /> Cash on Delivery
                </label>
                <label className={`payment-option ${payment === 'upi' ? 'active' : ''}`}>
                  <input type="radio" name="payment" value="upi" checked={payment === 'upi'} onChange={e => setPayment(e.target.value)} />
                  <Smartphone size={20} /> UPI Payment
                </label>
                <label className={`payment-option ${payment === 'online' ? 'active' : ''}`}>
                  <input type="radio" name="payment" value="online" checked={payment === 'online'} onChange={e => setPayment(e.target.value)} />
                  <CreditCard size={20} /> Online Payment
                </label>
              </div>
            </div>

            <div className="checkout-section card animate-fade-in">
              <h3>📝 Special Instructions</h3>
              <textarea className="input-field notes-input" placeholder="Any special delivery instructions..." value={notes} onChange={e => setNotes(e.target.value)} />
            </div>
          </div>

          <div className="order-summary card animate-fade-in">
            <h3>Order Summary</h3>
            {cartItems.map(({ product, quantity }) => (
              <div key={product._id} className="summary-item">
                <span>{product.name} × {quantity}</span>
                <span>₹{product.price * quantity}</span>
              </div>
            ))}
            <div className="summary-divider" />
            <div className="summary-row"><span>Subtotal</span><span>₹{cartTotal}</span></div>
            {totalDistance > 0 && (
              <div className="summary-row"><span style={{fontSize:'0.85rem', color:'var(--text-muted)'}}>Distance</span><span style={{fontSize:'0.85rem', color:'var(--text-muted)'}}>{totalDistance.toFixed(1)} km</span></div>
            )}
            <div className="summary-row"><span>Delivery Fee</span><span className="text-success">{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span></div>
            <div className="summary-divider" />
            <div className="summary-row total"><span>Total</span><span>₹{total}</span></div>
            <button className="btn btn-primary btn-lg checkout-btn" onClick={handleOrder} disabled={loading}>
              {loading ? <span className="spinner" style={{width:20,height:20}} /> : `Place Order • ₹${total}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
