// src/pages/auth/VerifyOtp.jsx
import React, { useState, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { authService } from '../../services/authService';

export default function VerifyOtp() {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email || '';
  const [otp, setOtp]       = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const inputs = useRef([]);

  const handleChange = (index, val) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp];
    next[index] = val.slice(-1);
    setOtp(next);
    if (val && index < 5) inputs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0)
      inputs.current[index - 1]?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpStr = otp.join('');
    if (otpStr.length < 6) { toast.error('Enter all 6 digits'); return; }
    setLoading(true);
    try {
      await authService.verifyEmail({ email, otp: otpStr });
      toast.success('Email verified! Please login.');
      navigate('/login');
    } catch {} finally { setLoading(false); }
  };

  const handleResend = async () => {
    try {
      await authService.resendOtp(email);
      toast.info('New OTP sent to ' + email);
    } catch {}
  };

  return (
    <div style={wrap}>
      <div style={box}>
        <h1 style={{ fontSize: 26, color: '#1a237e', textAlign: 'center' }}>✉️ Verify Email</h1>
        <p style={{ color: '#616161', textAlign: 'center', margin: '12px 0 28px' }}>
          Enter the 6-digit OTP sent to<br /><strong>{email}</strong>
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 28 }}>
            {otp.map((digit, i) => (
              <input key={i} ref={el => inputs.current[i] = el}
                style={otpInput} type="text" inputMode="numeric"
                maxLength={1} value={digit}
                onChange={e => handleChange(i, e.target.value)}
                onKeyDown={e => handleKeyDown(i, e)} />
            ))}
          </div>
          <button className="btn btn-primary" style={{ width: '100%' }}
            type="submit" disabled={loading}>
            {loading ? 'Verifying…' : 'Verify OTP'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: '#616161' }}>
          Didn't receive OTP?{' '}
          <button onClick={handleResend} style={linkBtn}>Resend OTP</button>
        </p>
        <p style={{ textAlign: 'center', marginTop: 8 }}>
          <Link to="/login" style={{ fontSize: 13 }}>← Back to Login</Link>
        </p>
      </div>
    </div>
  );
}

const wrap     = { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg,#1a237e,#3949ab)', padding: 20 };
const box      = { background: '#fff', borderRadius: 16, padding: 40, width: '100%', maxWidth: 400, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' };
const otpInput = { width: 48, height: 54, border: '2px solid #c5cae9', borderRadius: 10, textAlign: 'center', fontSize: 22, fontWeight: 700, color: '#1a237e', outline: 'none' };
const linkBtn  = { background: 'none', border: 'none', color: '#1a237e', cursor: 'pointer', fontWeight: 600, fontSize: 14, textDecoration: 'underline' };
