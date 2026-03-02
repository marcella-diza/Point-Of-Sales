import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, Rocket } from 'lucide-react';
import { motion } from 'framer-motion';
import Swal from 'sweetalert2';
import translations, { getLanguage } from '../utils/language';
import { useTheme } from '../utils/ThemeContext';
import './ForgotPasswordPage.css';

const ForgotPasswordPage = () => {
  const { isDarkMode } = useTheme();
  const lang = localStorage.getItem('app_lang') || 'EN';
  const tAuth = translations[lang].auth.forgot;
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSendEmail = async (e) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        Swal.fire({
          icon: 'success',
          title: lang === 'EN' ? 'OTP Sent' : 'OTP Terkirim',
          text: data.message || (lang === 'EN' ? 'Check your email for the OTP code.' : 'Cek email Anda untuk kode OTP.'),
          timer: 2000,
          showConfirmButton: false,
          background: isDarkMode ? 'var(--card-bg)' : '#fff',
          color: isDarkMode ? '#fff' : '#545454',
        });
        navigate('/verify-otp', { state: { email } });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: data.error || 'Failed to send OTP. Please try again.',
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

          <form onSubmit={handleSendEmail}>
            <div className="form-group">
              <label>{tAuth.email_label}</label>
              <div className="input-wrapper">
                <Mail size={18} className="input-icon" style={{ position: 'absolute', left: '14px', color: '#6c757d' }} />
                <input
                  type="email"
                  placeholder="name@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{ paddingLeft: '40px' }}
                />
              </div>
            </div>

            <button type="submit" className="btn-reset" disabled={!email || loading}>
              {loading ? (lang === 'EN' ? 'Sending...' : 'Mengirim...') : tAuth.send_otp}
            </button>
          </form>
        </motion.div>

        <div className="forgot-footer">
          <Link to="/login" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <ArrowLeft size={16} /> {tAuth.back_to_login}
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default ForgotPasswordPage;
