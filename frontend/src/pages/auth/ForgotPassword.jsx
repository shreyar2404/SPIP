// src/pages/auth/ForgotPassword.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { authService } from '../../services/authService';

export default function ForgotPassword() {
  const [step, setStep]   = useState(1); // 1=email, 2=otp+newPwd
  const [email, setEmail] = useState('');
  const [form, setForm]   = useState({ otp: '', newPassword: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const sendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.forgotPassword(email);
      toast.success('OTP sent to ' + email);
      setStep(2);
    } catch {} finally { setLoading(false); }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    if (form.newPassword.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setLoading(true);
    try {
      await authService.resetPassword({ email, ...form });
      toast.success('Password reset! Please login.');
      navigate('/login');
    } catch {} finally { setLoading(false); }
  };

  return (
    <div style={wrap}>
      <div style={box}>
        <h1 style={{ fontSize: 24, color: '#1a237e', textAlign: 'center', marginBottom: 8 }}>
          🔐 Forgot Password
        </h1>
        <p style={{ color: '#616161', textAlign: 'center', marginBottom: 28, fontSize: 14 }}>
          {step === 1 ? 'Enter your email to receive a reset OTP' : 'Enter the OTP and your new password'}
        </p>

        {step === 1 ? (
          <form onSubmit={sendOtp}>
            <div className="form-group">
              <label>Email Address</label>
              <input className="form-control" type="email" value={email}
                onChange={e => setEmail(e.target.value)} required placeholder="you@example.com" />
            </div>
            <button className="btn btn-primary" style={{ width: '100%' }}
              type="submit" disabled={loading}>
              {loading ? 'Sending OTP…' : 'Send OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={resetPassword}>
            <div className="form-group">
              <label>OTP (sent to {email})</label>
              <input className="form-control" name="otp" value={form.otp}
                onChange={e => setForm({ ...form, otp: e.target.value })}
                required placeholder="6-digit OTP" maxLength={6} />
            </div>
            <div className="form-group">
              <label>New Password</label>
              <input className="form-control" type="password" name="newPassword"
                value={form.newPassword}
                onChange={e => setForm({ ...form, newPassword: e.target.value })}
                required placeholder="Min 8 characters" />
            </div>
            <button className="btn btn-primary" style={{ width: '100%' }}
              type="submit" disabled={loading}>
              {loading ? 'Resetting…' : 'Reset Password'}
            </button>
          </form>
        )}

        <p style={{ textAlign: 'center', marginTop: 20 }}>
          <Link to="/login" style={{ fontSize: 13 }}>← Back to Login</Link>
        </p>
      </div>
    </div>
  );
}

const wrap = { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg,#1a237e,#3949ab)', padding: 20 };
const box  = { background: '#fff', borderRadius: 16, padding: 40, width: '100%', maxWidth: 420, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' };
