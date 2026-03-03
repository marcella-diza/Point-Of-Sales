import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, Rocket } from 'lucide-react';
import { motion } from 'framer-motion';
import Swal from 'sweetalert2';
import translations, { getLanguage } from '../utils/language';
import { useTheme } from '../utils/ThemeContext';
import './ForgotPasswordPage.css';

/* ── Map raw backend error → friendly message ── */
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
  } else {
    if (msg.includes('not found') || msg.includes('email'))
      return 'Email not found. Please check your email address.';
    if (msg.includes('invalid'))
      return 'Invalid email format.';
    if (msg.includes('network') || msg.includes('connect') || msg.includes('fetch'))
      return 'Cannot connect to server. Check your connection.';
    return 'Something went wrong. Please try again.';
  }
};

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

  const swalTheme = {
    background: isDarkMode ? 'var(--card-bg)' : '#fff',
    color:      isDarkMode ? '#fff' : '#545454',
  };

  const handleEmailChange = (val) => {
    setEmail(val);
    if (emailError) setEmailError('');
  };

  const handleSendEmail = async (e) => {
    e.preventDefault();

    // ── Frontend validation ──
    if (!email.trim()) {
      setEmailError(lang === 'ID'
        ? 'Email wajib diisi.'
        : 'Email is required.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setEmailError(lang === 'ID'
        ? 'Format email tidak valid.'
        : 'Invalid email format.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/forgot-password', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        await Swal.fire({
          icon:              'success',
          title:             lang === 'ID' ? 'OTP Terkirim' : 'OTP Sent',
          text:              data.message || (lang === 'ID'
                               ? 'Cek email Anda untuk kode OTP.'
                               : 'Check your email for the OTP code.'),
          timer:             2000,
          showConfirmButton: false,
          ...swalTheme,
        });
        navigate('/verify-otp', { state: { email } });
      } else {
        // ── Friendly error from backend ──
        Swal.fire({
          icon:  'error',
          title: lang === 'ID' ? 'Gagal' : 'Failed',
          text:  getForgotError(data.error || '', lang),
          confirmButtonText: 'OK',
          ...swalTheme,
        });
      }
    } catch (err) {
      Swal.fire({
        icon:  'error',
        title: lang === 'ID' ? 'Kesalahan Koneksi' : 'Connection Error',
        text:  lang === 'ID'
          ? 'Tidak dapat terhubung ke server.'
          : 'Could not connect to the server.',
        confirmButtonText: 'OK',
        ...swalTheme,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-container">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="forgot-header"
      >
        <div className="forgot-logo">
          <Rocket size={32} />
        </div>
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
                <Mail
                  size={18}
                  className="input-icon"
                  style={{ position: 'absolute', left: '14px', color: '#6c757d' }}
                />
                <input
                  type="email"
                  placeholder="name@gmail.com"
                  value={email}
                  onChange={(e) => handleEmailChange(e.target.value)}
                  className={emailError ? 'input-error' : ''}
                  style={{ paddingLeft: '40px' }}
                />
              </div>
              {emailError && (
                <span className="field-error">{emailError}</span>
              )}
            </div>

            <button type="submit" className="btn-reset" disabled={loading}>
              {loading
                ? (lang === 'ID' ? 'Mengirim...' : 'Sending...')
                : tAuth.send_otp}
            </button>
          </form>
        </motion.div>

        <div className="forgot-footer">
          <Link
            to="/login"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            <ArrowLeft size={16} /> {tAuth.back_to_login}
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default ForgotPasswordPage;