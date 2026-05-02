import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginUser, registerUser } from '../utils/api';
import { Mail, Lock, User, Phone, Eye, EyeOff, Store } from 'lucide-react';
import toast from 'react-hot-toast';
import './Auth.css';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'customer' });
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = isLogin
        ? await loginUser({ email: form.email, password: form.password })
        : await registerUser(form);
      
      login(data.token, data.user);
      toast.success(isLogin ? 'Welcome back! 🎉' : 'Account created! 🎉');
      navigate(data.user.role === 'shopowner' ? '/dashboard' : '/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container animate-scale-in">
        <div className="auth-header">
          <h1 className="auth-title">{isLogin ? 'Welcome Back' : 'Create Account'}</h1>
          <p className="auth-subtitle">
            {isLogin ? 'Login to continue shopping' : 'Join LocalKart today'}
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {!isLogin && (
            <>
              <div className="input-group">
                <label>Full Name</label>
                <div className="input-with-icon">
                  <User size={18} className="input-icon" />
                  <input type="text" name="name" className="input-field" placeholder="Enter your name" value={form.name} onChange={handleChange} required />
                </div>
              </div>
              <div className="input-group">
                <label>Phone Number</label>
                <div className="input-with-icon">
                  <Phone size={18} className="input-icon" />
                  <input type="tel" name="phone" className="input-field" placeholder="Enter phone number" value={form.phone} onChange={handleChange} required />
                </div>
              </div>
              <div className="input-group">
                <label>I want to</label>
                <div className="role-selector">
                  <button type="button" className={`role-btn ${form.role === 'customer' ? 'active' : ''}`} onClick={() => setForm({...form, role: 'customer'})}>
                    <User size={16} /> Shop
                  </button>
                  <button type="button" className={`role-btn ${form.role === 'shopowner' ? 'active' : ''}`} onClick={() => setForm({...form, role: 'shopowner'})}>
                    <Store size={16} /> Sell
                  </button>
                </div>
              </div>
            </>
          )}

          <div className="input-group">
            <label>Email</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <input type="email" name="email" className="input-field" placeholder="Enter your email" value={form.email} onChange={handleChange} required />
            </div>
          </div>

          <div className="input-group">
            <label>Password</label>
            <div className="input-with-icon">
              <Lock size={18} className="input-icon" />
              <input type={showPass ? 'text' : 'password'} name="password" className="input-field" placeholder="Enter password" value={form.password} onChange={handleChange} required minLength={6} />
              <button type="button" className="pass-toggle" onClick={() => setShowPass(!showPass)}>
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={loading}>
            {loading ? <span className="spinner" style={{width: 20, height: 20}} /> : (isLogin ? 'Login' : 'Create Account')}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button className="auth-switch" onClick={() => setIsLogin(!isLogin)}>
              {isLogin ? 'Sign Up' : 'Login'}
            </button>
          </p>
        </div>

        {isLogin && (
          <div className="demo-accounts">
            <p className="demo-title">Demo Accounts:</p>
            <button className="demo-btn" onClick={() => setForm({...form, email: 'rahul@test.com', password: 'password123'})}>👤 Customer</button>
            <button className="demo-btn" onClick={() => setForm({...form, email: 'amit@shop.com', password: 'password123'})}>🏪 Shop Owner</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
