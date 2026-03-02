import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Lock, ArrowLeft, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';
import Swal from 'sweetalert2';
import translations from '../utils/language';
import { useTheme } from '../utils/ThemeContext';
import './ResetPasswordPage.css';

const ResetPasswordPage = () => {
  const { isDarkMode } = useTheme();
  const lang = localStorage.getItem('app_lang') || 'EN';
  const tAuth = translations[lang].auth.reset;
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword && newPassword === confirmPassword) {
      const email = location.state?.email;
      const otp = location.state?.otp;

      if (!email || !otp) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: lang === 'EN' ? 'Session expired. Please start over.' : 'Sesi berakhir. Silakan mulai dari awal.',
          background: isDarkMode ? 'var(--card-bg)' : '#fff',
          color: isDarkMode ? '#fff' : '#545454',
        });
        navigate('/forgot-password');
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
          Swal.fire({
            icon: 'success',
            title: 'Success!',
            text: lang === 'EN' ? 'Your password has been reset.' : 'Kata sandi Anda telah diatur ulang.',
            timer: 2000,
            showConfirmButton: false,
            background: isDarkMode ? 'var(--card-bg)' : '#fff',
            color: isDarkMode ? '#fff' : '#545454',
          });
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: data.error || 'Failed to reset password.',
            background: isDarkMode ? 'var(--card-bg)' : '#fff',
            color: isDarkMode ? '#fff' : '#545454',
          });
        }
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'Connection Error',
          text: 'Could not connect to the server.',
          background: isDarkMode ? 'var(--card-bg)' : '#fff',
          color: isDarkMode ? '#fff' : '#545454',
        });
      } finally {
        setLoading(false);
      }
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

            <form onSubmit={handleResetPassword}>
              <div className="form-group" style={{ marginBottom: '15px' }}>
                <label>{tAuth.new_password}</label>
                <div className="input-wrapper">
                  <Lock size={18} style={{ position: 'absolute', left: '14px', color: '#6c757d' }} />
                  <input
                    type={showNewPassword ? "text" : "password"}
                    placeholder={tAuth.new_password_placeholder}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    style={{ paddingLeft: '40px', paddingRight: '40px' }}
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    style={{ position: 'absolute', right: '12px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', color: '#6c757d' }}
                  >
                    {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '25px' }}>
                <label>{tAuth.confirm_password}</label>
                <div className="input-wrapper">
                  <Lock size={18} style={{ position: 'absolute', left: '14px', color: '#6c757d' }} />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder={tAuth.confirm_password_placeholder}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    style={{ paddingLeft: '40px', paddingRight: '40px' }}
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={{ position: 'absolute', right: '12px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', color: '#6c757d' }}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="btn-reset" disabled={!newPassword || newPassword !== confirmPassword || loading}>
                {loading ? (lang === 'EN' ? 'Updating...' : 'Memperbarui...') : tAuth.update_password}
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
    </div>
  );
};

export default ResetPasswordPage;
