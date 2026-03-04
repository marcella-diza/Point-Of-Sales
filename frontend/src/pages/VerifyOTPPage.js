import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { KeyRound, ArrowLeft, CheckCircle2, XCircle, AlertTriangle, X } from 'lucide-react';
import { motion } from 'framer-motion';
import translations, { getLanguage } from '../utils/language';
import { useTheme } from '../utils/ThemeContext';
import './VerifyOTPPage.css';

/* ─────────────────────────────────────────────
   Custom Alert Modal — pengganti SweetAlert2
───────────────────────────────────────────── */
const AlertModal = ({ isOpen, type, title, message, confirmText, onClose }) => {
  if (!isOpen) return null;

  const cfg = {
    success: { icon: <CheckCircle2 size={30} color="#22c55e" />,  bg: 'rgba(34,197,94,0.12)'  },
    error:   { icon: <XCircle      size={30} color="#ef4444" />,  bg: 'rgba(239,68,68,0.12)'   },
    warning: { icon: <AlertTriangle size={30} color="#f59e0b" />, bg: 'rgba(245,158,11,0.12)' },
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
          textAlign: 'center', position: 'relative',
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

/* ════════════════════════════════════════════
   VerifyOTPPage
════════════════════════════════════════════ */
const VerifyOTPPage = () => {
  const { isDarkMode } = useTheme();
  const [lang, setLangState] = useState(getLanguage());

  useEffect(() => {
    const handleLangChange = () => setLangState(getLanguage());
    window.addEventListener('languageChange', handleLangChange);
    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const tAuth = translations[lang].auth.verify;

  const [otp,     setOtp]     = useState(['', '', '', '', '', '']);
  const [email,   setEmail]   = useState('');
  const [loading, setLoading] = useState(false);

  const otpRefs = [useRef(), useRef(), useRef(), useRef(), useRef(), useRef()];
  const navigate = useNavigate();
  const location = useLocation();

  const defaultAlert = { isOpen: false, type: 'error', title: '', message: '', onClose: null };
  const [alert, setAlert] = useState(defaultAlert);
  const closeAlert = () => setAlert(defaultAlert);
  const showAlert  = (type, title, message, onClose) =>
    setAlert({ isOpen: true, type, title, message, onClose: onClose || closeAlert });

  useEffect(() => {
    if (location.state?.email) setEmail(location.state.email);
  }, [location, navigate]);

  const handleOtpChange = (index, value) => {
    if (isNaN(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value !== '' && index < 5) otpRefs[index + 1].current.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0)
      otpRefs[index - 1].current.focus();
  };

  /* Paste 6 digit sekaligus */
  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const newOtp = [...otp];
    pasted.split('').forEach((ch, i) => { newOtp[i] = ch; });
    setOtp(newOtp);
    otpRefs[Math.min(pasted.length, 5)].current?.focus();
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    const otpValue = otp.join('');
    if (otpValue.length !== 6) return;

    setLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: otpValue }),
      });
      const data = await response.json();

      if (response.ok) {
        showAlert(
          'success',
          lang === 'ID' ? 'OTP Terverifikasi' : 'OTP Verified',
          lang === 'ID'
            ? 'Anda sekarang dapat mengatur ulang kata sandi Anda.'
            : 'You can now reset your password.',
          () => { closeAlert(); navigate('/reset-password', { state: { email, otp: otpValue } }); }
        );
      } else {
        showAlert('error',
          lang === 'ID' ? 'Verifikasi Gagal' : 'Verification Failed',
          data.error || (lang === 'ID' ? 'OTP tidak valid atau sudah kadaluarsa.' : 'Invalid or expired OTP.')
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

  const handleResend = () => {
    showAlert('success',
      lang === 'ID' ? 'OTP Dikirim Ulang' : 'OTP Resent',
      lang === 'ID'
        ? 'Kode OTP baru telah dikirim ke email Anda.'
        : 'A new OTP code has been sent to your email.'
    );
  };

  return (
    <div className="verify-container">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="verify-card"
      >
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="icon-wrapper">
            <KeyRound size={24} />
          </div>
          <h2>{tAuth.title}</h2>
          <p className="subtitle">
            {tAuth.subtitle_pre}<br />
            <strong>{email || 'your email'}</strong>
          </p>

          <form onSubmit={handleVerifyOTP}>
            <div className="otp-container">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={otpRefs[index]}
                  type="text"
                  inputMode="numeric"
                  maxLength="1"
                  value={digit}
                  onChange={e => handleOtpChange(index, e.target.value)}
                  onKeyDown={e => handleOtpKeyDown(index, e)}
                  onPaste={index === 0 ? handleOtpPaste : undefined}
                  className="otp-input"
                  required
                />
              ))}
            </div>

            <button
              type="submit"
              className="btn-verify"
              disabled={otp.join('').length < 6 || loading}
            >
              {loading
                ? (lang === 'ID' ? 'Memverifikasi...' : 'Verifying...')
                : tAuth.verify_code}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: 'var(--text-secondary)' }}>
            {tAuth.resend_prompt}{' '}
            <span
              onClick={handleResend}
              style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }}
            >
              {tAuth.resend_action}
            </span>
          </div>
        </motion.div>

        <div className="verify-footer">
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

export default VerifyOTPPage;