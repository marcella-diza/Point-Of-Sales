import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { KeyRound, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import './VerifyOTPPage.css';

const VerifyOTPPage = () => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const otpRefs = [useRef(), useRef(), useRef(), useRef(), useRef(), useRef()];
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');

  useEffect(() => {
    // If user comes from forgot password, they should have passed the email
    if (location.state && location.state.email) {
      setEmail(location.state.email);
    } else {
      // Optional: Redirect back if no email is found
      // navigate('/forgot-password');
    }
  }, [location, navigate]);

  const handleOtpChange = (index, value) => {
    if (isNaN(value)) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Move to next input if filled
    if (value !== '' && index < 5) {
      otpRefs[index + 1].current.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs[index - 1].current.focus();
    }
  };

  const handleVerifyOTP = (e) => {
    e.preventDefault();
    const otpValue = otp.join('');
    if (otpValue.length === 6) {
      navigate('/reset-password', { state: { email, otp: otpValue } });
    }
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
          <h2>Verify OTP</h2>
          <p className="subtitle">Enter the 6-digit code we sent to<br/><strong>{email || 'your email'}</strong></p>

          <form onSubmit={handleVerifyOTP}>
            <div className="otp-container">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={otpRefs[index]}
                  type="text"
                  maxLength="1"
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(index, e)}
                  className="otp-input"
                  required
                />
              ))}
            </div>

            <button type="submit" className="btn-verify" disabled={otp.join('').length < 6}>
              Verify Code
            </button>
          </form>
          <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#6c757d' }}>
            Didn't receive code? <span style={{ color: '#007bff', cursor: 'pointer', fontWeight: '600' }} onClick={() => alert('OTP Resent!')}>Resend</span>
          </div>
        </motion.div>

        <div className="verify-footer">
          <Link to="/login" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <ArrowLeft size={16} /> Back to Sign In
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default VerifyOTPPage;
