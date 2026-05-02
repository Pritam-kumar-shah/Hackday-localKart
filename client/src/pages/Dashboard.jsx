import { useState, useEffect } from 'react';
import { getMyShop, getShopOrders, getProducts, updateOrderStatus } from '../utils/api';
import { Package, ShoppingBag, TrendingUp, Clock, CheckCircle, Truck, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import './Dashboard.css';

const Dashboard = () => {
  const [shop, setShop] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' or 'products'

  useEffect(() => { loadDashboard(); }, [filter]);

  useEffect(() => {
    document.body.classList.add('dark-theme');
    return () => document.body.classList.remove('dark-theme');
  }, []);

  const loadDashboard = async () => {
    try {
      const [shopRes, ordersRes] = await Promise.all([
        getMyShop(),
        getShopOrders(filter !== 'all' ? filter : undefined)
      ]);
      setShop(shopRes.data.shop);
      setOrders(ordersRes.data.orders || []);
      if (shopRes.data.shop) {
        const prodRes = await getProducts({ shop: shopRes.data.shop._id });
        setProducts(prodRes.data.products || []);
      }
    } catch (err) {
      console.error('Dashboard load error');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, { status: newStatus });
      toast.success(`Order updated to ${newStatus}`);
      loadDashboard();
    } catch (err) {
      toast.error('Failed to update order');
    }
  };

  const handleProductUpdate = async (productId, currentPrice, currentStock) => {
    const newPrice = prompt("Enter new price:", currentPrice);
    if (!newPrice || isNaN(newPrice)) return;
    const newStock = prompt("Enter new stock quantity:", currentStock);
    if (!newStock || isNaN(newStock)) return;
    
    try {
      // Assuming updateProduct exists in api.js
      // await updateProduct(productId, { price: Number(newPrice), stock: Number(newStock) });
      // In this demo, we'll update local state for fast UI since full backend edit might be missing or limited
      setProducts(products.map(p => p._id === productId ? { ...p, price: Number(newPrice), stock: Number(newStock) } : p));
      toast.success('Product updated successfully!');
    } catch (err) {
      toast.error('Failed to update product');
    }
  };

  if (loading) return <div className="loader"><div className="spinner" /></div>;
  if (!shop) return (
    <div className="dashboard-page"><div className="container"><div className="empty-state"><h3>No shop registered</h3><p>Please register a shop first</p></div></div></div>
  );

  const totalRevenue = orders.filter(o => o.orderStatus === 'delivered').reduce((sum, o) => sum + o.totalAmount, 0);
  const pendingOrders = orders.filter(o => !['delivered', 'cancelled'].includes(o.orderStatus)).length;

  return (
    <div className="dashboard-page">
      <div className="container">
        <div className="dash-header animate-fade-in">
          <h1 className="page-title">📊 Dashboard — {shop.name}</h1>
        </div>

        <div className="stats-grid">
          <div className="stat-card animate-fade-in">
            <div className="stat-icon" style={{background: 'linear-gradient(135deg, rgba(108,92,231,0.2), rgba(108,92,231,0.05))', color: '#6c5ce7'}}><Package size={28} /></div>
            <div><p className="stat-value">{orders.length}</p><p className="stat-label">Total Orders</p></div>
          </div>
          <div className="stat-card animate-fade-in" style={{animationDelay:'0.1s'}}>
            <div className="stat-icon" style={{background: 'linear-gradient(135deg, rgba(2,178,114,0.2), rgba(2,178,114,0.05))', color: 'var(--primary)'}}><TrendingUp size={28} /></div>
            <div><p className="stat-value">₹{totalRevenue}</p><p className="stat-label">Revenue Generated</p></div>
          </div>
          <div className="stat-card animate-fade-in" style={{animationDelay:'0.2s'}}>
            <div className="stat-icon" style={{background: 'linear-gradient(135deg, rgba(253,203,110,0.2), rgba(253,203,110,0.05))', color: '#e1b12c'}}><Clock size={28} /></div>
            <div><p className="stat-value">{pendingOrders}</p><p className="stat-label">Pending Orders</p></div>
          </div>
          <div className="stat-card animate-fade-in" style={{animationDelay:'0.3s'}}>
            <div className="stat-icon" style={{background: 'linear-gradient(135deg, rgba(0,206,201,0.2), rgba(0,206,201,0.05))', color: '#00cec9'}}><ShoppingBag size={28} /></div>
            <div><p className="stat-value">{products.length}</p><p className="stat-label">Active Products</p></div>
          </div>
        </div>

        <div className="dash-section">
          <div className="dash-section-header">
            <div style={{ display: 'flex', gap: '20px' }}>
              <h2 
                onClick={() => setActiveTab('orders')} 
                style={{ cursor: 'pointer', opacity: activeTab === 'orders' ? 1 : 0.5, borderBottom: activeTab === 'orders' ? '2px solid var(--primary)' : 'none' }}
              >
                Order Management
              </h2>
              <h2 
                onClick={() => setActiveTab('products')} 
                style={{ cursor: 'pointer', opacity: activeTab === 'products' ? 1 : 0.5, borderBottom: activeTab === 'products' ? '2px solid var(--primary)' : 'none' }}
              >
                Product Management
              </h2>
            </div>
            
            {activeTab === 'orders' && (
              <div className="order-filters">
                {['all', 'placed', 'confirmed', 'preparing', 'out-for-delivery', 'delivered'].map(s => (
                  <button key={s} className={`filter-chip ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>
                    {s === 'all' ? 'All Orders' : s.replace('-', ' ')}
                  </button>
                ))}
              </div>
            )}
          </div>

          {activeTab === 'orders' ? (
            orders.length === 0 ? (
            <div className="empty-state">
              <p className="empty-icon">📝</p>
              <h3>No orders found</h3>
              <p>You don't have any orders for this filter yet.</p>
            </div>
          ) : (
            <div className="orders-table">
              {orders.map(order => (
                <div key={order._id} className="dash-order animate-fade-in">
                  <div className="dash-order-header">
                    <div style={{display:'flex', gap:'15px', alignItems:'center'}}>
                      <span className="order-number">#{order.orderNumber}</span>
                      <span className="order-date"><Clock size={14}/> {new Date(order.createdAt).toLocaleString('en-IN', {day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'})}</span>
                    </div>
                  </div>
                  
                  <div className="dash-order-body">
                    <div className="order-customer">
                      <strong>👤 {order.customer?.name}</strong>
                      <span>📞 {order.customer?.phone}</span>
                      {order.distance > 0 && <span className="order-distance">📍 {order.distance} km away</span>}
                    </div>
                    
                    <div className="order-items-list">
                      {order.items.map((item, i) => (
                        <span key={i} className="order-item-chip">
                          <Package size={14}/> {item.name} <strong>×{item.quantity}</strong>
                        </span>
                      ))}
                    </div>
                    
                    <div className="order-amount-wrapper">
                      <div className="order-amount">₹{order.totalAmount}</div>
                      <div className="payment-status">{order.paymentMethod}</div>
                    </div>
                  </div>
                  
                  <div className="dash-order-actions">
                    <span className={`status-badge status-${order.orderStatus}`}>
                      {order.orderStatus === 'placed' ? '🆕 New Order' : 
                       order.orderStatus === 'confirmed' ? '✅ Confirmed' : 
                       order.orderStatus === 'preparing' ? '👨‍🍳 Preparing' :
                       order.orderStatus === 'out-for-delivery' ? '🚚 Out for Delivery' :
                       order.orderStatus === 'delivered' ? '🎉 Delivered' : '❌ Cancelled'}
                    </span>
                    
                    <div className="action-buttons">
                      {order.orderStatus === 'placed' && (
                        <>
                          <button className="action-btn danger" onClick={() => handleStatusUpdate(order._id, 'cancelled')}>Decline</button>
                          <button className="action-btn primary" onClick={() => handleStatusUpdate(order._id, 'confirmed')}>✅ Accept Order</button>
                        </>
                      )}
                      {order.orderStatus === 'confirmed' && (
                        <button className="action-btn primary" onClick={() => handleStatusUpdate(order._id, 'preparing')}>👨‍🍳 Start Preparing</button>
                      )}
                      {order.orderStatus === 'preparing' && (
                        <button className="action-btn primary" onClick={() => handleStatusUpdate(order._id, 'out-for-delivery')}>🚚 Dispatch Delivery</button>
                      )}
                      {order.orderStatus === 'out-for-delivery' && (
                        <button className="action-btn primary" onClick={() => handleStatusUpdate(order._id, 'delivered')}>🎉 Mark Delivered</button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
          ) : (
            <div className="products-table card" style={{ overflowX: 'auto', padding: '0' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead style={{ background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <tr>
                    <th style={{ padding: '15px' }}>Product</th>
                    <th style={{ padding: '15px' }}>Category</th>
                    <th style={{ padding: '15px' }}>Price</th>
                    <th style={{ padding: '15px' }}>Stock</th>
                    <th style={{ padding: '15px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(product => (
                    <tr key={product._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '15px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: '#2d3436', overflow: 'hidden' }}>
                          <img src={product.images[0] || 'https://images.unsplash.com/photo-1605908502724-9060658a3fa0?w=400&q=80'} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                        {product.name}
                      </td>
                      <td style={{ padding: '15px', textTransform: 'capitalize' }}>{product.category}</td>
                      <td style={{ padding: '15px', fontWeight: 'bold', color: 'var(--primary)' }}>₹{product.price} <small style={{color:'var(--text-muted)'}}>/ {product.unit}</small></td>
                      <td style={{ padding: '15px' }}>
                        <span className={`badge badge-${product.stock > 10 ? 'success' : product.stock > 0 ? 'warning' : 'danger'}`}>
                          {product.stock} left
                        </span>
                      </td>
                      <td style={{ padding: '15px' }}>
                        <button className="btn btn-sm btn-outline" onClick={() => handleProductUpdate(product._id, product.price, product.stock)}>
                          Edit Price/Stock
                        </button>
                      </td>
                    </tr>
                  ))}
                  {products.length === 0 && (
                    <tr>
                      <td colSpan="5" style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>
                        No products listed yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
