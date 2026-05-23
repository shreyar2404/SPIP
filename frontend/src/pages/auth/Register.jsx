// src/pages/auth/Register.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { authService } from '../../services/authService';

export default function Register() {
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '',
    password: '', phoneNumber: '', role: 'CUSTOMER',
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setLoading(true);
    try {
      await authService.register(form);
      toast.success('Registered! Check your email for the OTP.');
      navigate('/verify-email', { state: { email: form.email } });
    } catch {
      // handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={wrap}>
      <div style={box}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <h1 style={{ fontSize: 26, color: '#1a237e' }}>🏗️ SPIP</h1>
          <p style={{ color: '#616161' }}>Create your account</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label>First Name</label>
              <input className="form-control" name="firstName" value={form.firstName}
                onChange={handleChange} required placeholder="John" />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input className="form-control" name="lastName" value={form.lastName}
                onChange={handleChange} required placeholder="Doe" />
            </div>
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input className="form-control" type="email" name="email" value={form.email}
              onChange={handleChange} required placeholder="you@example.com" />
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <input className="form-control" name="phoneNumber" value={form.phoneNumber}
              onChange={handleChange} placeholder="+91 98765 43210" />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input className="form-control" type="password" name="password" value={form.password}
              onChange={handleChange} required placeholder="Min 8 characters" />
          </div>

          <div className="form-group">
            <label>Register As</label>
            <select className="form-control" name="role" value={form.role} onChange={handleChange}>
              <option value="CUSTOMER">Customer (Investor)</option>
              <option value="BUILDER">Builder / Developer</option>
            </select>
          </div>

          <button className="btn btn-primary" style={{ width: '100%' }}
            type="submit" disabled={loading}>
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14 }}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

const wrap = { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg,#1a237e,#3949ab)', padding: 20 };
const box  = { background: '#fff', borderRadius: 16, padding: 36, width: '100%', maxWidth: 460, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' };
