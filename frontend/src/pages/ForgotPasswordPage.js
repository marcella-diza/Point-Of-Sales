import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, Rocket, CheckCircle2, XCircle, AlertTriangle, X } from 'lucide-react';
import { motion } from 'framer-motion';
import translations, { getLanguage } from '../utils/language';
import { useTheme } from '../utils/ThemeContext';
import './ForgotPasswordPage.css';

/* ─────────────────────────────────────────────
   Custom Alert Modal — pengganti SweetAlert2
───────────────────────────────────────────── */
const AlertModal = ({ isOpen, type, title, message, confirmText, onClose }) => {
  if (!isOpen) return null;

  const cfg = {
    success: { icon: <CheckCircle2 size={30} color="#22c55e" />, bg: 'rgba(34,197,94,0.12)'   },
    error:   { icon: <XCircle      size={30} color="#ef4444" />, bg: 'rgba(239,68,68,0.12)'    },
    warning: { icon: <AlertTriangle size={30} color="#f59e0b" />, bg: 'rgba(245,158,11,0.12)'  },
  };
  const { icon, bg } = cfg[type] || cfg.error;

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.88, y: 16 }}
        animate={{ opacity: 1, scale: 1,    y: 0  }}
        transition={{ type: 'spring', stiffness: 340, damping: 26 }}
        onClick={e => e.stopPropagation()}
        style={{
          background: 'var(--card-bg)',
          borderRadius: 18,
          border: '1px solid var(--border-color)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
          padding: '36px 28px 28px',
          width: '100%', maxWidth: 360,
          textAlign: 'center',
          position: 'relative',
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: 14, right: 14,
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--text-secondary)', display: 'flex', padding: 4, borderRadius: 6,
          }}
        >
          <X size={18} />
        </button>

        <div style={{
          width: 64, height: 64, borderRadius: '50%', background: bg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 18px',
        }}>
          {icon}
        </div>

        <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>
          {title}
        </h3>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: 26 }}>
          {message}
        </p>

        <button
          onClick={onClose}
          style={{
            width: '100%', padding: '12px 0',
            background: 'var(--primary)', color: '#fff',
            border: 'none', borderRadius: 10,
            fontWeight: 700, fontSize: 15, cursor: 'pointer',
            fontFamily: 'inherit',
            boxShadow: '0 4px 14px rgba(0,123,255,0.25)',
          }}
        >
          {confirmText || 'OK'}
        </button>
      </motion.div>
    </div>
  );
};

/* ── Map raw backend error → pesan ramah ── */
const getForgotError = (raw, lang) => {
  const msg = (raw || '').toLowerCase();
  if (lang === 'ID') {
    if (msg.includes('not found') || msg.includes('email'))
      return 'Email tidak ditemukan. Periksa kembali alamat email Anda.';
    if (msg.includes('invalid'))
      return 'Format email tidak valid.';
    if (msg.includes('network') || msg.includes('connect') || msg.includes('fetch'))
      return 'Tidak dapat terhubung ke server. Periksa koneksi Anda.';
    return 'Terjadi kesalahan. Silakan coba lagi.';
  }
  if (msg.includes('not found') || msg.includes('email'))
    return 'Email not found. Please check your email address.';
  if (msg.includes('invalid'))
    return 'Invalid email format.';
  if (msg.includes('network') || msg.includes('connect') || msg.includes('fetch'))
    return 'Cannot connect to server. Check your connection.';
  return 'Something went wrong. Please try again.';
};

/* ════════════════════════════════════════════
   ForgotPasswordPage
════════════════════════════════════════════ */
const ForgotPasswordPage = () => {
  const { isDarkMode } = useTheme();
  const [lang, setLangState] = useState(getLanguage());

  useEffect(() => {
    const handleLangChange = () => setLangState(getLanguage());
    window.addEventListener('languageChange', handleLangChange);
    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const tAuth = translations[lang].auth.forgot;

  const [email,      setEmail]      = useState('');
  const [emailError, setEmailError] = useState('');
  const [loading,    setLoading]    = useState(false);
  const navigate = useNavigate();

  const defaultAlert = { isOpen: false, type: 'error', title: '', message: '', onClose: null };
  const [alert, setAlert] = useState(defaultAlert);
  const closeAlert = () => setAlert(defaultAlert);
  const showAlert  = (type, title, message, onClose) =>
    setAlert({ isOpen: true, type, title, message, onClose: onClose || closeAlert });

  const handleEmailChange = (val) => {
    setEmail(val);
    if (emailError) setEmailError('');
  };

  const handleSendEmail = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      setEmailError(lang === 'ID' ? 'Email wajib diisi.' : 'Email is required.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setEmailError(lang === 'ID' ? 'Format email tidak valid.' : 'Invalid email format.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();

      if (response.ok) {
        showAlert(
          'success',
          lang === 'ID' ? 'OTP Terkirim' : 'OTP Sent',
          data.message || (lang === 'ID'
            ? 'Cek email Anda untuk kode OTP.'
            : 'Check your email for the OTP code.'),
          () => { closeAlert(); navigate('/verify-otp', { state: { email } }); }
        );
      } else {
        showAlert('error',
          lang === 'ID' ? 'Gagal' : 'Failed',
          getForgotError(data.error || '', lang)
        );
      }
    } catch {
      showAlert('error',
        lang === 'ID' ? 'Kesalahan Koneksi' : 'Connection Error',
        lang === 'ID' ? 'Tidak dapat terhubung ke server.' : 'Could not connect to the server.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-container">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="forgot-header">
        <div className="forgot-logo"><Rocket size={32} /></div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="forgot-card"
      >
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h2>{tAuth.title}</h2>
          <p className="subtitle">{tAuth.subtitle}</p>

          <form onSubmit={handleSendEmail} noValidate>
            <div className="form-group">
              <label>{tAuth.email_label}</label>
              <div className="input-wrapper">
                <Mail size={18} className="input-icon"
                  style={{ position: 'absolute', left: '14px', color: '#6c757d' }} />
                <input
                  type="email"
                  placeholder="name@gmail.com"
                  value={email}
                  onChange={e => handleEmailChange(e.target.value)}
                  className={emailError ? 'input-error' : ''}
                  style={{ paddingLeft: '40px' }}
                />
              </div>
              {emailError && <span className="field-error">{emailError}</span>}
            </div>

            <button type="submit" className="btn-reset" disabled={loading}>
              {loading ? (lang === 'ID' ? 'Mengirim...' : 'Sending...') : tAuth.send_otp}
            </button>
          </form>
        </motion.div>

        <div className="forgot-footer">
          <Link to="/login" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <ArrowLeft size={16} /> {tAuth.back_to_login}
          </Link>
        </div>
      </motion.div>

      <AlertModal
        isOpen={alert.isOpen}
        type={alert.type}
        title={alert.title}
        message={alert.message}
        confirmText={lang === 'ID' ? 'Oke' : 'OK'}
        onClose={alert.onClose || closeAlert}
      />
    </div>
  );
};

export default ForgotPasswordPage;