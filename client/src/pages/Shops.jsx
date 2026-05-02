import { useState, useEffect } from 'react';
import { useLocation } from '../context/LocationContext';
import { getNearbyShops, getShops } from '../utils/api';
import ShopCard from '../components/ShopCard';
import { MapPin, Filter, Search } from 'lucide-react';
import './Shops.css';

const shopCategories = [
  { id: 'all', name: 'All Shops' }, { id: 'grocery', name: 'Grocery' },
  { id: 'fruits-vegetables', name: 'Fruits & Veggies' }, { id: 'bakery', name: 'Bakery' },
  { id: 'electronics', name: 'Electronics' }, { id: 'pharmacy', name: 'Pharmacy' },
  { id: 'dairy', name: 'Dairy' }, { id: 'sweets', name: 'Sweets' },
  { id: 'general-store', name: 'General Store' },
];

const Shops = () => {
  const { location: userLoc, requestLocation } = useLocation();
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');
  const [radius, setRadius] = useState(5);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadShops();
  }, [userLoc, category, radius]);

  const loadShops = async () => {
    setLoading(true);
    try {
      let res;
      if (userLoc) {
        res = await getNearbyShops(userLoc.lat, userLoc.lng, radius, category !== 'all' ? category : undefined);
        setShops(res.data.shops || []);
      } else {
        res = await getShops({ category: category !== 'all' ? category : undefined });
        setShops(res.data.shops || []);
      }
    } catch (err) {
      console.error('Failed to load shops');
    } finally {
      setLoading(false);
    }
  };

  const filteredShops = shops.filter(shop => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return shop.name.toLowerCase().includes(query) || 
           (shop.tags && shop.tags.some(tag => tag.toLowerCase().includes(query)));
  });

  return (
    <div className="shops-page">
      <div className="container">
        <div className="shops-header animate-fade-in">
          <div>
            <h1 className="page-title">🏪 {userLoc ? 'Nearby Shops' : 'All Shops'}</h1>
            <p className="page-subtitle">{shops.length} shops found {userLoc ? `within ${radius} km` : ''}</p>
          </div>
          <div className="shops-controls">
            {!userLoc && (
              <button className="btn btn-primary btn-sm" onClick={requestLocation}>
                <MapPin size={16} /> Enable Location
              </button>
            )}
            {userLoc && (
              <select className="input-field radius-select" value={radius} onChange={(e) => setRadius(Number(e.target.value))}>
                <option value={2}>2 km</option>
                <option value={5}>5 km</option>
                <option value={10}>10 km</option>
                <option value={20}>20 km</option>
              </select>
            )}
          </div>
        </div>

        <div className="categories-filter">
          {shopCategories.map(cat => (
            <button key={cat.id} className={`filter-chip ${category === cat.id ? 'active' : ''}`} onClick={() => setCategory(cat.id)}>
              {cat.name}
            </button>
          ))}
        </div>

        <div className="shops-search" style={{ margin: 'var(--spacing-md) 0', display: 'flex', gap: '10px' }}>
          <div className="input-group" style={{ flex: 1, position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              className="input-field" 
              style={{ paddingLeft: '45px', width: '100%' }}
              placeholder="Search specific shop or item (e.g. Fresh Mart, electronics)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="loader"><div className="spinner" /></div>
        ) : filteredShops.length > 0 ? (
          <div className="shops-grid">
            {filteredShops.map(shop => <ShopCard key={shop._id} shop={shop} />)}
          </div>
        ) : (
          <div className="empty-state">
            <p className="empty-icon">🏪</p>
            <h3>No shops found nearby</h3>
            <p>Try increasing the radius or changing category</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Shops;
