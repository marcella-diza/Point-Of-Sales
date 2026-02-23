import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Coins } from 'lucide-react';
import { motion } from 'framer-motion';
import './ForgotPasswordPage.css';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="forgot-container">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="forgot-header"
      >
        <div className="forgot-logo">
          <Coins size={32} />
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="forgot-card"
      >
        {!submitted ? (
          <>
            <h2>Forgot Password?</h2>
            <p className="subtitle">Enter your email and we'll send you instructions to reset your password.</p>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Email Address</label>
                <div className="input-wrapper">
                  <input 
                    type="email" 
                    placeholder="name@company.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn-reset">
                Send Instructions <Mail size={18} />
              </button>
            </form>
          </>
        ) : (
          <div style={{ textAlign: 'center' }}>
            <div style={{ 
              width: 56, height: 56, background: '#e9f7ef', color: '#28a745', 
              borderRadius: '50%', display: 'flex', alignItems: 'center', 
              justifyContent: 'center', margin: '0 auto 20px' 
            }}>
              <Mail size={24} />
            </div>
            <h2>Check your email</h2>
            <p className="subtitle">We have sent password recovery instructions to your email address.</p>
            <button className="btn-reset" onClick={() => setSubmitted(false)}>
              Resend Email
            </button>
          </div>
        )}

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
