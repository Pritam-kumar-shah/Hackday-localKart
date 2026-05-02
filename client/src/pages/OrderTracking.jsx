import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getOrder, simulateTracking } from '../utils/api';
import DeliveryMap from '../components/DeliveryMap';
import { Package, Clock, CheckCircle, Truck, MapPin, Phone, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import './OrderTracking.css';

const OrderTracking = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);

  useEffect(() => {
    loadOrder();
    // Refresh tracking every 10 seconds if out for delivery
    const interval = setInterval(() => {
      if (order && order.orderStatus === 'out-for-delivery') {
        loadOrder(false);
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [id, order?.orderStatus]);

  const loadOrder = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    try {
      const { data } = await getOrder(id);
      setOrder(data.order);
    } catch (err) {
      toast.error('Failed to load order tracking');
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  const handleSimulate = async () => {
    setSimulating(true);
    try {
      await simulateTracking(id);
      await loadOrder(false);
      toast.success('Rider moved!');
    } catch (err) {
      toast.error('Simulation failed');
    } finally {
      setSimulating(false);
    }
  };

  if (loading) return <div className="loader"><div className="spinner" /></div>;
  if (!order) return <div className="empty-state"><h3>Order not found</h3></div>;

  const isDelivering = order.orderStatus === 'out-for-delivery';
  const tracking = order.deliveryTracking;

  return (
    <div className="tracking-page">
      <div className="container">
        <div className="tracking-header animate-fade-in">
          <div>
            <h1 className="page-title">Track Order #{order.orderNumber}</h1>
            <p className="page-subtitle">From 🏪 {order.shop?.name}</p>
          </div>
          <div className="status-badge" data-status={order.orderStatus}>
            {order.orderStatus.replace('-', ' ')}
          </div>
        </div>

        <div className="tracking-layout">
          <div className="tracking-main">
            {/* Live Map (Only show if we have tracking coords) */}
            {tracking?.shopLocation?.coordinates?.length === 2 && (
              <div className="map-section card animate-fade-in">
                <div className="map-header">
                  <h3><MapPin size={18} /> Live Location</h3>
                  {isDelivering && (
                    <button className="btn btn-primary btn-sm" onClick={handleSimulate} disabled={simulating}>
                      <RefreshCw size={14} className={simulating ? 'spin' : ''} /> Simulate Move
                    </button>
                  )}
                </div>
                <DeliveryMap tracking={tracking} />
                
                {isDelivering && tracking?.assignedRider?.name && (
                  <div className="rider-info glass">
                    <div className="rider-avatar">🛵</div>
                    <div className="rider-details">
                      <h4>{tracking.assignedRider.name}</h4>
                      <p>Delivery Partner</p>
                    </div>
                    <a href={`tel:${tracking.assignedRider.phone}`} className="btn btn-secondary btn-icon">
                      <Phone size={18} />
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* Tracking Timeline */}
            <div className="timeline-section card animate-fade-in" style={{animationDelay:'0.1s'}}>
              <h3>Delivery Updates</h3>
              <div className="timeline">
                {tracking?.trackingUpdates?.map((update, i) => (
                  <div key={i} className="timeline-item">
                    <div className="timeline-dot" />
                    <div className="timeline-content">
                      <p className="timeline-msg">{update.message}</p>
                      <span className="timeline-time">{new Date(update.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </div>
                  </div>
                )).reverse()}
              </div>
            </div>
          </div>

          <div className="tracking-sidebar">
            <div className="order-summary card animate-fade-in" style={{animationDelay:'0.2s'}}>
              <h3>Order Details</h3>
              <div className="summary-items">
                {order.items.map((item, i) => (
                  <div key={i} className="summary-item">
                    <span>{item.quantity}x {item.name}</span>
                    <span>₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
              <div className="summary-divider" />
              <div className="summary-row total">
                <span>Total Amount</span>
                <span className="text-success">₹{order.totalAmount}</span>
              </div>
              <p className="payment-status">
                Payment: <strong>{order.paymentMethod.toUpperCase()}</strong> ({order.paymentStatus})
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;
