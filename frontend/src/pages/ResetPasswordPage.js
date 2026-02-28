import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Lock, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import Swal from 'sweetalert2';
import './ResetPasswordPage.css';

const ResetPasswordPage = () => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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
          text: 'Session expired. Please start over.',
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
            text: 'Your password has been reset.',
            timer: 2000,
            showConfirmButton: false
          });
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: data.error || 'Failed to reset password.',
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
            <h2>Reset Password</h2>
            <p className="subtitle">Please enter your new password below.</p>

            <form onSubmit={handleResetPassword}>
              <div className="form-group" style={{ marginBottom: '15px' }}>
                <label>New Password</label>
                <div className="input-wrapper">
                  <Lock size={18} style={{ position: 'absolute', left: '14px', color: '#6c757d' }} />
                  <input
                    type="password"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    style={{ paddingLeft: '40px' }}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '25px' }}>
                <label>Confirm Password</label>
                <div className="input-wrapper">
                  <Lock size={18} style={{ position: 'absolute', left: '14px', color: '#6c757d' }} />
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    style={{ paddingLeft: '40px' }}
                  />
                </div>
              </div>

              <button type="submit" className="btn-reset" disabled={!newPassword || newPassword !== confirmPassword || loading}>
                {loading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center' }}>
            <div className="icon-wrapper success">
              <CheckCircle2 size={28} />
            </div>
            <h2>Password Reset!</h2>
            <p className="subtitle">Your password has been successfully reset. You can now log in with your new password.</p>
            <Link to="/login" className="btn-reset" style={{ textDecoration: 'none', display: 'flex', justifyContent: 'center' }}>
              Continue to Login
            </Link>
          </motion.div>
        )}

        {!success && (
          <div className="reset-footer">
            <Link to="/login" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <ArrowLeft size={16} /> Back to Sign In
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default ResetPasswordPage;
