import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Lock, ArrowLeft, CheckCircle2, Eye, EyeOff, XCircle, AlertTriangle, X } from 'lucide-react';
import { motion } from 'framer-motion';
import translations, { getLanguage } from '../utils/language';
import { useTheme } from '../utils/ThemeContext';
import './ResetPasswordPage.css';

/* ─────────────────────────────────────────────
   Custom Alert Modal — pengganti SweetAlert2
───────────────────────────────────────────── */
const AlertModal = ({ isOpen, type, title, message, confirmText, onClose }) => {
  if (!isOpen) return null;

  const cfg = {
    success: { icon: <CheckCircle2  size={30} color="#22c55e" />, bg: 'rgba(34,197,94,0.12)'  },
    error:   { icon: <XCircle       size={30} color="#ef4444" />, bg: 'rgba(239,68,68,0.12)'   },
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

/* ─────────────────────────────────────────────
   Password strength checker
   Wajib: ≥8 char, huruf besar, huruf kecil,
           angka, simbol
───────────────────────────────────────────── */
const buildRules = (pw, lang) => [
  {
    test:  pw.length >= 8,
    label: lang === 'ID' ? 'Minimal 8 karakter'     : 'At least 8 characters',
  },
  {
    test:  /[A-Z]/.test(pw),
    label: lang === 'ID' ? 'Huruf besar (A–Z)'       : 'Uppercase letter (A–Z)',
  },
  {
    test:  /[a-z]/.test(pw),
    label: lang === 'ID' ? 'Huruf kecil (a–z)'       : 'Lowercase letter (a–z)',
  },
  {
    test:  /[0-9]/.test(pw),
    label: lang === 'ID' ? 'Angka (0–9)'              : 'Number (0–9)',
  },
  {
    test:  /[^A-Za-z0-9]/.test(pw),
    label: lang === 'ID' ? 'Simbol (!@#$%^&*...)'    : 'Symbol (!@#$%^&*...)',
  },
];

const getStrengthInfo = (passed, lang) => {
  if (passed <= 1) return { label: lang === 'ID' ? 'Sangat Lemah' : 'Very Weak',   color: '#ef4444' };
  if (passed === 2) return { label: lang === 'ID' ? 'Lemah'       : 'Weak',         color: '#f97316' };
  if (passed === 3) return { label: lang === 'ID' ? 'Sedang'      : 'Fair',         color: '#f59e0b' };
  if (passed === 4) return { label: lang === 'ID' ? 'Kuat'        : 'Strong',       color: '#22c55e' };
  return               { label: lang === 'ID' ? 'Sangat Kuat'    : 'Very Strong',   color: '#16a34a' };
};

/* ════════════════════════════════════════════
   ResetPasswordPage
════════════════════════════════════════════ */
const ResetPasswordPage = () => {
  const { isDarkMode } = useTheme();
  const [lang, setLangState] = useState(getLanguage());

  useEffect(() => {
    const handleLangChange = () => setLangState(getLanguage());
    window.addEventListener('languageChange', handleLangChange);
    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const tAuth = translations[lang].auth.reset;

  const [newPassword,         setNewPassword]         = useState('');
  const [confirmPassword,     setConfirmPassword]     = useState('');
  const [showNewPassword,     setShowNewPassword]     = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [success,             setSuccess]             = useState(false);
  const [loading,             setLoading]             = useState(false);
  const [confirmError,        setConfirmError]        = useState('');

  const navigate = useNavigate();
  const location = useLocation();

  const defaultAlert = { isOpen: false, type: 'error', title: '', message: '', onClose: null };
  const [alert, setAlert] = useState(defaultAlert);
  const closeAlert = () => setAlert(defaultAlert);
  const showAlert  = (type, title, message, onClose) =>
    setAlert({ isOpen: true, type, title, message, onClose: onClose || closeAlert });

  /* ── Strength ── */
  const rules       = buildRules(newPassword, lang);
  const passedCount = rules.filter(r => r.test).length;
  const isStrong    = passedCount === rules.length;
  const sInfo       = getStrengthInfo(passedCount, lang);

  const handleConfirmChange = (val) => {
    setConfirmPassword(val);
    if (confirmError) setConfirmError('');
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();

    /* 1 — kekuatan password */
    if (!isStrong) {
      showAlert('warning',
        lang === 'ID' ? 'Kata Sandi Lemah' : 'Weak Password',
        lang === 'ID'
          ? 'Kata sandi harus memenuhi semua persyaratan keamanan di atas.'
          : 'Password must meet all security requirements listed above.'
      );
      return;
    }

    /* 2 — kecocokan */
    if (newPassword !== confirmPassword) {
      setConfirmError(lang === 'ID' ? 'Kata sandi tidak cocok.' : 'Passwords do not match.');
      return;
    }

    const email = location.state?.email;
    const otp   = location.state?.otp;

    if (!email || !otp) {
      showAlert('error', 'Error',
        lang === 'ID'
          ? 'Sesi berakhir. Silakan mulai dari awal.'
          : 'Session expired. Please start over.',
        () => { closeAlert(); navigate('/forgot-password'); }
      );
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, password: newPassword }),
      });
      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        showAlert('success',
          lang === 'ID' ? 'Berhasil!' : 'Success!',
          lang === 'ID'
            ? 'Kata sandi Anda telah berhasil diatur ulang.'
            : 'Your password has been reset successfully.'
        );
      } else {
        showAlert('error', 'Error',
          data.error || (lang === 'ID' ? 'Gagal mengatur ulang kata sandi.' : 'Failed to reset password.')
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
    <div className="reset-container">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="reset-card"
      >
        {!success ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="icon-wrapper">
              <Lock size={24} />
            </div>
            <h2>{tAuth.title}</h2>
            <p className="subtitle">{tAuth.subtitle}</p>

            <form onSubmit={handleResetPassword} noValidate>

              {/* ── New Password ── */}
              <div className="form-group" style={{ marginBottom: 15 }}>
                <label>{tAuth.new_password}</label>
                <div className="input-wrapper">
                  <Lock size={18} style={{ position: 'absolute', left: '14px', color: '#6c757d' }} />
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    placeholder={tAuth.new_password_placeholder}
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    required
                    style={{ paddingLeft: '40px', paddingRight: '40px' }}
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                  >
                    {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {/* ── Password strength UI ── */}
                {newPassword.length > 0 && (
                  <div style={{ marginTop: 10 }}>
                    {/* Segmented strength bar */}
                    <div style={{ display: 'flex', gap: 4, marginBottom: 5 }}>
                      {rules.map((_, i) => (
                        <div key={i} style={{
                          flex: 1, height: 4, borderRadius: 99,
                          background: i < passedCount ? sInfo.color : 'var(--border-color)',
                          transition: 'background 0.25s',
                        }} />
                      ))}
                    </div>

                    {/* Strength label */}
                    <p style={{ fontSize: 12, fontWeight: 600, color: sInfo.color, marginBottom: 8 }}>
                      {sInfo.label}
                    </p>

                    {/* Rule checklist */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {rules.map((rule, i) => (
                        <div key={i} style={{
                          display: 'flex', alignItems: 'center', gap: 7,
                          fontSize: 12,
                          color: rule.test ? '#22c55e' : 'var(--text-secondary)',
                        }}>
                          <span style={{
                            width: 16, height: 16, borderRadius: '50%',
                            background: rule.test ? 'rgba(34,197,94,0.15)' : 'var(--hover-bg)',
                            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 10, fontWeight: 700, flexShrink: 0,
                            color: rule.test ? '#22c55e' : 'var(--text-secondary)',
                          }}>
                            {rule.test ? '✓' : '○'}
                          </span>
                          {rule.label}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* ── Confirm Password ── */}
              <div className="form-group" style={{ marginBottom: 25 }}>
                <label>{tAuth.confirm_password}</label>
                <div className="input-wrapper">
                  <Lock size={18} style={{ position: 'absolute', left: '14px', color: '#6c757d' }} />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder={tAuth.confirm_password_placeholder}
                    value={confirmPassword}
                    onChange={e => handleConfirmChange(e.target.value)}
                    required
                    className={confirmError ? 'input-error' : ''}
                    style={{ paddingLeft: '40px', paddingRight: '40px' }}
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {confirmError && <span className="field-error">{confirmError}</span>}
              </div>

              <button
                type="submit"
                className="btn-reset"
                disabled={!newPassword || !confirmPassword || loading}
              >
                {loading
                  ? (lang === 'ID' ? 'Memperbarui...' : 'Updating...')
                  : tAuth.update_password}
              </button>
            </form>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center' }}>
            <div className="icon-wrapper success">
              <CheckCircle2 size={28} />
            </div>
            <h2>{tAuth.success_title}</h2>
            <p className="subtitle">{tAuth.success_subtitle}</p>
            <Link to="/login" className="btn-reset" style={{ textDecoration: 'none', display: 'flex', justifyContent: 'center' }}>
              {tAuth.continue_to_login}
            </Link>
          </motion.div>
        )}

        {!success && (
          <div className="reset-footer">
            <Link to="/login" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <ArrowLeft size={16} /> {tAuth.back_to_login}
            </Link>
          </div>
        )}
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

export default ResetPasswordPage;