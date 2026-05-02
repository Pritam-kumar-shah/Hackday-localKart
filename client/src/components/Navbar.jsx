import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLocation } from '../context/LocationContext';
import { ShoppingCart, User, MapPin, Search, Menu, X, Store, Package, LogOut, Home } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const { location, requestLocation } = useLocation();
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/products?search=${encodeURIComponent(search.trim())}`);
      setSearch('');
    }
  };

  return (
    <nav className="navbar glass">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">
          <div className="brand-icon">🛒</div>
          <span className="brand-text">Local<span className="brand-highlight">Kart</span></span>
        </Link>

        <div className="navbar-location" onClick={requestLocation}>
          <MapPin size={16} className="location-icon" />
          <span className="location-text">
            {location ? (location.label || 'Location Detected 📍') : 'Set Location'}
          </span>
        </div>

        <form className="navbar-search" onSubmit={handleSearch}>
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search products, shops..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
        </form>

        <div className="navbar-actions">
          <Link to="/cart" className="nav-icon-btn" title="Cart">
            <ShoppingCart size={22} />
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>

          {user ? (
            <div className="profile-wrapper">
              <button className="nav-icon-btn profile-btn" onClick={() => setProfileOpen(!profileOpen)}>
                <User size={22} />
              </button>
              {profileOpen && (
                <div className="profile-dropdown glass animate-scale-in">
                  <div className="profile-header">
                    <div className="profile-avatar">{user.name[0]}</div>
                    <div>
                      <p className="profile-name">{user.name}</p>
                      <p className="profile-role">{user.role}</p>
                    </div>
                  </div>
                  <div className="profile-divider" />
                  <Link to="/orders" className="profile-item" onClick={() => setProfileOpen(false)}>
                    <Package size={16} /> My Orders
                  </Link>
                  {user.role === 'shopowner' && (
                    <Link to="/dashboard" className="profile-item" onClick={() => setProfileOpen(false)}>
                      <Store size={16} /> Dashboard
                    </Link>
                  )}
                  <button className="profile-item danger" onClick={() => { logout(); setProfileOpen(false); }}>
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">Login</Link>
          )}

          <button className="nav-icon-btn hide-desktop" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-menu glass animate-slide-up">
          <Link to="/" onClick={() => setMenuOpen(false)}><Home size={18} /> Home</Link>
          <Link to="/shops" onClick={() => setMenuOpen(false)}><Store size={18} /> Nearby Shops</Link>
          <Link to="/products" onClick={() => setMenuOpen(false)}><Package size={18} /> Products</Link>
          <Link to="/cart" onClick={() => setMenuOpen(false)}><ShoppingCart size={18} /> Cart ({cartCount})</Link>
          {user && <Link to="/orders" onClick={() => setMenuOpen(false)}><Package size={18} /> Orders</Link>}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
