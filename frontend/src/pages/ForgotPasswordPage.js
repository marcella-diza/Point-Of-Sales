import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, Rocket } from 'lucide-react';
import { motion } from 'framer-motion';
import Swal from 'sweetalert2';
import './ForgotPasswordPage.css';

const ForgotPasswordPage = () => {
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
          title: 'OTP Sent',
          text: data.message || 'Check your email for the OTP code.',
          timer: 2000,
          showConfirmButton: false
        });
        navigate('/verify-otp', { state: { email } });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: data.error || 'Failed to send OTP. Please try again.',
        });
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Connection Error',
        text: 'Could not connect to the server.',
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
          <h2>Forgot Password?</h2>
          <p className="subtitle">Enter your email and we'll send you a 6-digit OTP to reset your password.</p>

          <form onSubmit={handleSendEmail}>
            <div className="form-group">
              <label>Email Address</label>
              <div className="input-wrapper">
                <Mail size={18} className="input-icon" style={{ position: 'absolute', left: '14px', color: '#6c757d' }} />
                <input
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{ paddingLeft: '40px' }}
                />
              </div>
            </div>

            <button type="submit" className="btn-reset" disabled={!email || loading}>
              {loading ? 'Sending...' : 'Send OTP'}
            </button>
          </form>
        </motion.div>

        <div className="forgot-footer">
          <Link to="/login" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <ArrowLeft size={16} /> Back to Sign In
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default ForgotPasswordPage;
