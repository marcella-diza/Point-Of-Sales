import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, LogIn, HelpCircle, Coins, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { login, setToken, setUser } from '../services/api';
import './LoginPage.css';

const LoginPage = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await login(formData.username, formData.password);
      setToken(data.token);
      setUser(data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="login-header"
      >
        <div className="login-logo">
          <Coins size={32} />
        </div>
        <h1>Cashier Excel <span>v3.0</span></h1>
        <p>Professional POS & Inventory Management</p>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="login-card"
      >
        <h2>Welcome Back</h2>
        <p className="subtitle">Please enter your credentials to continue.</p>

        <form onSubmit={handleLogin}>
          {error && <div className="error-message">{error}</div>}
          <div className="form-group">
            <label>Username</label>
            <div className="input-wrapper">
              <input 
                type="text" 
                placeholder="e.g. admin" 
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="input-wrapper">
              <input 
                type={showPassword ? "text" : "password"} 
                placeholder="••••••••" 
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
              <button 
                type="button" 
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="form-options">
            <Link to="/forgot-password" title="Forgot Password?" className="forgot-password">Forgot Password?</Link>
          </div>

          <button type="submit" className="btn-signin" disabled={loading}>
            {loading ? (
              <>Processing... <Loader2 size={18} className="animate-spin" /></>
            ) : (
              <>Sign In <LogIn size={18} /></>
            )}
          </button>
        </form>

        {/* <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '14px', color: '#6c757d' }}>
          Don't have an account? <Link to="/register" style={{ color: '#007bff', fontWeight: 600 }}>Sign Up</Link>
        </div> */}
      </motion.div>
    </div>
  );
};

export default LoginPage;
