import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyOrders } from '../utils/api';
import { Package, Clock, CheckCircle, Truck, MapPin, Leaf, Award, Store } from 'lucide-react';
import './Orders.css';

const statusConfig = {
  placed: { color: 'var(--info)', icon: '📝', label: 'Placed' },
  confirmed: { color: 'var(--primary-light)', icon: '✅', label: 'Confirmed' },
  preparing: { color: 'var(--warning)', icon: '👨‍🍳', label: 'Preparing' },
  ready: { color: 'var(--secondary)', icon: '📦', label: 'Ready' },
  'out-for-delivery': { color: 'var(--accent)', icon: '🚚', label: 'Out for Delivery' },
  delivered: { color: 'var(--success)', icon: '✅', label: 'Delivered' },
  cancelled: { color: 'var(--danger)', icon: '❌', label: 'Cancelled' },
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const { data } = await getMyOrders();
      setOrders(data.orders || []);
    } catch (err) {
      console.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loader"><div className="spinner" /></div>;

  return (
    <div className="orders-page">
      <div className="container">
        <h1 className="page-title animate-fade-in">📋 My Orders</h1>

        {orders.length === 0 ? (
          <div className="empty-state animate-scale-in">
            <p className="empty-icon">🛍️</p>
            <h3>No orders yet</h3>
            <p>Start shopping to see your orders here</p>
          </div>
        ) : (
          <>


            <div className="orders-list">
            {orders.map(order => {
              const status = statusConfig[order.orderStatus] || statusConfig.placed;
              return (
                <div key={order._id} className="order-card animate-fade-in">
                  <div className="order-header">
                    <div>
                      <span className="order-number">#{order.orderNumber}</span>
                      <span className="order-date"><Clock size={12}/> {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour:'2-digit', minute:'2-digit' })}</span>
                    </div>
                    <span className="order-status" style={{ color: status.color, background: `${status.color}15`, border: `1px solid ${status.color}30` }}>
                      {status.icon} {status.label}
                    </span>
                  </div>
                  <div className="order-shop">
                    <span>🏪 {order.shop?.name || 'Shop'}</span>
                    {order.distance > 0 && <span className="order-distance"><MapPin size={14} /> {order.distance} km away</span>}
                  </div>
                  <div className="order-items">
                    {order.items.map((item, i) => (
                      <div key={i} className="order-item-row">
                        <span><Package size={16}/> {item.name} <span className="item-qty">×{item.quantity}</span></span>
                        <span className="item-price">₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>
                  <div className="order-footer">
                    <span className="order-payment">💳 {order.paymentMethod}</span>
                    <div className="order-total-wrapper">
                      <span className="order-total">Total: ₹{order.totalAmount}</span>
                      {order.orderStatus !== 'cancelled' && order.orderStatus !== 'delivered' && (
                        <Link to={`/orders/${order._id}/track`} className="track-btn">📍 Track Order</Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Orders;
