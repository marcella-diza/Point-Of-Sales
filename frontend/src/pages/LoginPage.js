import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, LogIn, Rocket, Loader2, User, Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import { login, setToken, setUser } from '../services/api';
import translations from '../utils/language';
import { useTheme } from '../utils/ThemeContext';
import './LoginPage.css';

const LoginPage = () => {
  const { isDarkMode } = useTheme();
  const lang = localStorage.getItem('app_lang') || 'EN';
  const t = translations[lang].auth.login;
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
          <Rocket size={32} />
        </div>
        <h1>POS <span>Antigravity</span></h1>
        <p>{t.title}</p>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="login-card"
      >
        <h2>{t.welcome}</h2>
        <p className="subtitle">{t.subtitle}</p>

        <form onSubmit={handleLogin}>
          {error && <div className="error-message">{error}</div>}
          <div className="form-group">
            <label>{t.username}</label>
            <div className="input-wrapper">
              <User size={18} style={{ position: 'absolute', left: '14px', color: '#6c757d' }} />
              <input 
                type="text" 
                placeholder={t.username_placeholder} 
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                required
                style={{ paddingLeft: '40px' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label>{t.password}</label>
            <div className="input-wrapper">
              <Lock size={18} style={{ position: 'absolute', left: '14px', color: '#6c757d' }} />
              <input 
                type={showPassword ? "text" : "password"} 
                placeholder="••••••••" 
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                style={{ paddingLeft: '40px', paddingRight: '40px' }}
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
            <Link to="/forgot-password" title={t.forgot_password} className="forgot-password">{t.forgot_password}</Link>
          </div>

          <button type="submit" className="btn-signin" disabled={loading}>
            {loading ? (
              <>{lang === 'EN' ? 'Processing...' : 'Memproses...'} <Loader2 size={18} className="animate-spin" /></>
            ) : (
              <>{t.sign_in} <LogIn size={18} /></>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default LoginPage;
