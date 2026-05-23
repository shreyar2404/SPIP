// src/pages/auth/Login.jsx
// CHANGES: (1) Remove demo credentials box  (2) Advanced AI dark-theme UI
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const [form, setForm]       = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw]   = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const from = location.state?.from?.pathname || '/';

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authService.login(form);
      const { token, user } = res.data.data;
      login(token, user);
      toast.success('Welcome back, ' + user.firstName + '!');
      navigate(from, { replace: true });
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        'Login failed. Please check your credentials.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={wrap}>
      {/* Background blobs */}
      <div style={blob1} />
      <div style={blob2} />

      <div style={box}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={logoWrap}>
            <span style={logoIcon}>⬡</span>
          </div>
          <h1 style={title}>SPIP</h1>
          <p style={subtitle}>Smart Plot Investment Platform</p>
        </div>

        <h2 style={formTitle}>Sign In</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <div className="input-icon-wrap">
              <span className="input-icon">✉️</span>
              <input
                className="form-control"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Password</label>
            <div style={{ position: 'relative' }}>
              <span className="input-icon" style={{ position:'absolute',left:14,top:'50%',transform:'translateY(-50%)',color:'var(--text-muted)',pointerEvents:'none' }}>🔒</span>
              <input
                className="form-control"
                type={showPw ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={handleChange}
                required
                placeholder="••••••••"
                style={{ paddingLeft: 42, paddingRight: 42 }}
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                style={eyeBtn}
              >{showPw ? '🙈' : '👁️'}</button>
            </div>
          </div>

          <div style={{ textAlign: 'right', marginBottom: 20 }}>
            <Link to="/forgot-password" style={{ fontSize: 13, color: 'var(--primary-light)' }}>
              Forgot password?
            </Link>
          </div>

          <button
            className="btn btn-primary"
            style={{ width: '100%', padding: '13px', fontSize: 15 }}
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                <span className="spinner" style={{ width: 18, height: 18, margin: 0, borderWidth: 2 }} />
                Signing in…
              </span>
            ) : '→  Sign In'}
          </button>
        </form>

        <div style={{ height: 1, background: 'var(--border)', margin: '24px 0' }} />

        <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--text-sec)' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ fontWeight: 600, color: 'var(--primary-light)' }}>
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}

const wrap = {
  minHeight: '100vh',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  background: 'var(--bg)',
  padding: 20,
  position: 'relative',
  overflow: 'hidden',
};
const blob1 = {
  position: 'fixed', top: '-20%', left: '-10%',
  width: 600, height: 600,
  borderRadius: '50%',
  background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)',
  pointerEvents: 'none',
};
const blob2 = {
  position: 'fixed', bottom: '-20%', right: '-10%',
  width: 500, height: 500,
  borderRadius: '50%',
  background: 'radial-gradient(circle, rgba(6,182,212,0.10) 0%, transparent 70%)',
  pointerEvents: 'none',
};
const box = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border)',
  borderRadius: 24,
  padding: '40px 36px',
  width: '100%', maxWidth: 420,
  boxShadow: 'var(--shadow-card)',
  position: 'relative', zIndex: 1,
};
const logoWrap = {
  width: 64, height: 64,
  background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(6,182,212,0.15))',
  border: '1px solid var(--border)',
  borderRadius: 18,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  margin: '0 auto 12px',
};
const logoIcon = {
  fontSize: 32, color: '#6366f1',
  filter: 'drop-shadow(0 0 8px rgba(99,102,241,0.8))',
};
const title = {
  fontSize: 28, fontWeight: 800, fontFamily: "'Space Grotesk', sans-serif",
  background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
};
const subtitle = { color: 'var(--text-muted)', fontSize: 13, marginTop: 4 };
const formTitle = { fontSize: 18, fontWeight: 700, color: 'var(--text)', marginBottom: 22 };
const eyeBtn = {
  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
  background: 'none', border: 'none', cursor: 'pointer', fontSize: 16,
};