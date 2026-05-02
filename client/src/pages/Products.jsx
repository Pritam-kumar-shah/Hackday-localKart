import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLocation } from '../context/LocationContext';
import { getProducts, getNearbyProducts } from '../utils/api';
import ProductCard from '../components/ProductCard';
import { Filter, Search, MapPin } from 'lucide-react';
import './Products.css';

const categories = [
  { id: 'all', name: 'All' }, { id: 'grocery', name: 'Grocery' },
  { id: 'fruits-vegetables', name: 'Fruits & Veggies' }, { id: 'dairy', name: 'Dairy' },
  { id: 'bakery', name: 'Bakery' }, { id: 'electronics', name: 'Electronics' },
  { id: 'snacks', name: 'Snacks' }, { id: 'household', name: 'Household' },
  { id: 'personal-care', name: 'Personal Care' }, { id: 'sweets', name: 'Sweets' },
  { id: 'mobile-accessories', name: 'Mobile Acc.' },
];

const Products = () => {
  const [searchParams] = useSearchParams();
  const { location: userLoc } = useLocation();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [nearbyMode, setNearbyMode] = useState(!!userLoc);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    loadProducts();
  }, [category, nearbyMode]);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q) { setSearch(q); loadProducts(q); }
    const c = searchParams.get('category');
    if (c) setCategory(c);
  }, [searchParams]);

  const loadProducts = async (q) => {
    setLoading(true);
    try {
      let res;
      const params = { category: category !== 'all' ? category : undefined, search: q || search || undefined, limit: 50 };
      if (nearbyMode && userLoc) {
        res = await getNearbyProducts(userLoc.lat, userLoc.lng, 10, params);
      } else {
        res = await getProducts(params);
      }
      setProducts(res.data.products || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      console.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadProducts();
  };

  return (
    <div className="products-page">
      <div className="container">
        <div className="products-header animate-fade-in">
          <h1 className="page-title">
            {nearbyMode ? '📍 Products Near You' : '🛍️ All Products'}
          </h1>
          <p className="page-subtitle">
            {total} products available {nearbyMode ? 'from nearby shops' : ''}
          </p>
        </div>

        <div className="products-toolbar">
          <form className="toolbar-search" onSubmit={handleSearch}>
            <Search size={18} className="search-icon" />
            <input type="text" placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} className="input-field" />
          </form>

          {userLoc && (
            <button className={`btn btn-sm ${nearbyMode ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setNearbyMode(!nearbyMode)}>
              <MapPin size={16} /> {nearbyMode ? 'Nearby' : 'All Shops'}
            </button>
          )}
        </div>

        <div className="categories-filter">
          {categories.map(cat => (
            <button key={cat.id} className={`filter-chip ${category === cat.id ? 'active' : ''}`} onClick={() => setCategory(cat.id)}>
              {cat.name}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loader"><div className="spinner" /></div>
        ) : products.length > 0 ? (
          <div className="products-grid">{products.map(p => <ProductCard key={p._id} product={p} />)}</div>
        ) : (
          <div className="empty-state">
            <p className="empty-icon">🔍</p>
            <h3>No products found</h3>
            <p>Try adjusting your search or filters</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Products;
