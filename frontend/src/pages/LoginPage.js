import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, LogIn, Rocket, Loader2, User, Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import { login, setToken, setUser } from '../services/api';
import translations from '../utils/language';
import { useTheme } from '../utils/ThemeContext';
import './LoginPage.css';

/* ── Map raw backend error → friendly message ── */
const getFriendlyError = (raw, lang) => {
  const msg = (raw || '').toLowerCase();
  if (lang === 'ID') {
    if (msg.includes('invalid username') || msg.includes('invalid password') || msg.includes('invalid'))
      return 'Nama pengguna atau kata sandi salah.';
    if (msg.includes('not found') || msg.includes('user'))
      return 'Akun tidak ditemukan.';
    if (msg.includes('required') || msg.includes('password'))
      return 'Nama pengguna dan kata sandi wajib diisi.';
    if (msg.includes('network') || msg.includes('connect') || msg.includes('fetch'))
      return 'Tidak dapat terhubung ke server. Periksa koneksi Anda.';
    return 'Terjadi kesalahan. Silakan coba lagi.';
  } else {
    if (msg.includes('invalid username') || msg.includes('invalid password') || msg.includes('invalid'))
      return 'Invalid username or password.';
    if (msg.includes('not found') || msg.includes('user'))
      return 'Account not found.';
    if (msg.includes('required') || msg.includes('password'))
      return 'Username and password are required.';
    if (msg.includes('network') || msg.includes('connect') || msg.includes('fetch'))
      return 'Cannot connect to server. Check your connection.';
    return 'Something went wrong. Please try again.';
  }
};

const LoginPage = () => {
  const { isDarkMode } = useTheme();
  const lang = localStorage.getItem('app_lang') || 'EN';
  const t    = translations[lang].auth.login;
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState('');
  const [fieldErrors,  setFieldErrors]  = useState({ username: '', password: '' });
  const [formData,     setFormData]     = useState({ username: '', password: '' });

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // clear field error on type
    if (fieldErrors[field]) {
      setFieldErrors(prev => ({ ...prev, [field]: '' }));
    }
    if (error) setError('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    // ── Frontend validation ──
    const errs = { username: '', password: '' };
    let hasError = false;

    if (!formData.username.trim()) {
      errs.username = lang === 'ID'
        ? 'Nama pengguna wajib diisi.'
        : 'Username is required.';
      hasError = true;
    }
    if (!formData.password.trim()) {
      errs.password = lang === 'ID'
        ? 'Kata sandi wajib diisi.'
        : 'Password is required.';
      hasError = true;
    }

    if (hasError) {
      setFieldErrors(errs);
      return;
    }

    setLoading(true);
    setError('');
    setFieldErrors({ username: '', password: '' });

    try {
      const data = await login(formData.username, formData.password);
      setToken(data.token);
      setUser(data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(getFriendlyError(err.message, lang));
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

        <form onSubmit={handleLogin} noValidate>
          {/* Global error banner */}
          {error && <div className="error-message">{error}</div>}

          {/* Username */}
          <div className="form-group">
            <label>{t.username}</label>
            <div className="input-wrapper">
              <User size={18} style={{ position: 'absolute', left: '14px', color: '#6c757d' }} />
              <input
                type="text"
                placeholder={t.username_placeholder}
                value={formData.username}
                onChange={(e) => handleChange('username', e.target.value)}
                className={fieldErrors.username ? 'input-error' : ''}
                style={{ paddingLeft: '40px' }}
              />
            </div>
            {fieldErrors.username && (
              <span className="field-error">{fieldErrors.username}</span>
            )}
          </div>

          {/* Password */}
          <div className="form-group">
            <label>{t.password}</label>
            <div className="input-wrapper">
              <Lock size={18} style={{ position: 'absolute', left: '14px', color: '#6c757d' }} />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => handleChange('password', e.target.value)}
                className={fieldErrors.password ? 'input-error' : ''}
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
            {fieldErrors.password && (
              <span className="field-error">{fieldErrors.password}</span>
            )}
          </div>

          <div className="form-options">
            <Link to="/forgot-password" className="forgot-password">
              {t.forgot_password}
            </Link>
          </div>

          <button type="submit" className="btn-signin" disabled={loading}>
            {loading ? (
              <>{lang === 'ID' ? 'Memproses...' : 'Processing...'} <Loader2 size={18} className="animate-spin" /></>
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