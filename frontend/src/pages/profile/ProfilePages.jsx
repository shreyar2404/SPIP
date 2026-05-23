// src/pages/profile/ProfilePages.jsx
// CHANGES:
//   1. EditProfile — Added Address and Profession fields
//   2. EditProfile — PUT /auth/profile now correctly calls the backend endpoint
//   3. ChangePassword — unchanged (already worked)
//   4. ProfileHistory — unchanged

import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { bookingService } from '../../services/bookingService';
import API from '../../services/api';

/* ──────────────────────────────────────
   EDIT PROFILE
   ────────────────────────────────────── */
export function EditProfile() {
  const { user, login, token } = useAuth();
  const [form, setForm] = useState({
    firstName:   user?.firstName   || '',
    lastName:    user?.lastName    || '',
    phoneNumber: user?.phoneNumber || '',
    address:     user?.address     || '',
    profession:  user?.profession  || '',
  });
  const [saving, setSaving] = useState(false);

  // Keep form in sync if user context loads after first render
  useEffect(() => {
    if (user) {
      setForm({
        firstName:   user.firstName   || '',
        lastName:    user.lastName    || '',
        phoneNumber: user.phoneNumber || '',
        address:     user.address     || '',
        profession:  user.profession  || '',
      });
    }
  }, [user?.id]); // only re-sync when the user id changes (initial load)

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await API.put('/auth/profile', form);
      const updated = res.data?.data || res.data;
      login(token, { ...user, ...updated });
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const field = (key, value) => setForm(f => ({ ...f, [key]: value }));

  return (
    <div className="container page">
      <h1 className="page-title">Edit Profile</h1>
      <div style={{ maxWidth: 580 }}>
        <div className="card">
          {/* Avatar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
            <div style={avatarStyle}>
              {((user?.firstName?.[0] ?? '') + (user?.lastName?.[0] ?? '')).toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--text)' }}>
                {user?.firstName} {user?.lastName}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{user?.email}</div>
              <span
                style={{ marginTop: 4, display: 'inline-block' }}
                className={`badge badge-${user?.role === 'BUILDER' ? 'available' : 'confirmed'}`}
              >
                {user?.role}
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Name */}
            <div className="grid-2">
              <div className="form-group">
                <label>First Name *</label>
                <input className="form-control" value={form.firstName} required
                  onChange={e => field('firstName', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Last Name *</label>
                <input className="form-control" value={form.lastName} required
                  onChange={e => field('lastName', e.target.value)} />
              </div>
            </div>

            {/* Email (read-only) */}
            <div className="form-group">
              <label>Email Address</label>
              <input className="form-control" value={user?.email} disabled
                style={{ opacity: .6, cursor: 'not-allowed' }} />
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                Email cannot be changed.
              </span>
            </div>

            {/* Phone */}
            <div className="form-group">
              <label>Phone Number</label>
              <input className="form-control" value={form.phoneNumber}
                placeholder="+91 98765 43210"
                onChange={e => field('phoneNumber', e.target.value)} />
            </div>

            {/* Profession — NEW */}
            <div className="form-group">
              <label>Profession / Occupation</label>
              <input className="form-control" value={form.profession}
                placeholder="e.g. Software Engineer, Business Owner, Doctor…"
                onChange={e => field('profession', e.target.value)} />
            </div>

            {/* Address — NEW */}
            <div className="form-group">
              <label>Address</label>
              <textarea
                className="form-control"
                value={form.address}
                rows={3}
                placeholder="Flat / House No., Street, City, State, PIN"
                onChange={e => field('address', e.target.value)}
                style={{ resize: 'vertical', minHeight: 80 }}
              />
            </div>

            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? 'Saving…' : '💾 Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────
   CHANGE PASSWORD
   ────────────────────────────────────── */
export function ChangePassword() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) {
      toast.error('Passwords do not match'); return;
    }
    if (form.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters'); return;
    }
    setSaving(true);
    try {
      await API.put('/auth/change-password', {
        currentPassword: form.currentPassword,
        newPassword:     form.newPassword,
      });
      toast.success('Password changed successfully!');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to change password.');
    } finally { setSaving(false); }
  };

  return (
    <div className="container page">
      <h1 className="page-title">Change Password</h1>
      <div style={{ maxWidth: 480 }}>
        <div className="card">
          <form onSubmit={handleSubmit}>
            {['currentPassword', 'newPassword', 'confirmPassword'].map((key, i) => (
              <div className="form-group" key={key}>
                <label>
                  {['Current Password', 'New Password', 'Confirm New Password'][i]}
                </label>
                <input
                  className="form-control"
                  type="password"
                  value={form[key]}
                  required
                  placeholder="••••••••"
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                />
              </div>
            ))}

            <div style={{
              background: 'rgba(99,102,241,0.08)', border: '1px solid var(--border)',
              borderRadius: 10, padding: '12px 16px', marginBottom: 20, fontSize: 13,
              color: 'var(--text-sec)',
            }}>
              🔐 Password must be at least 8 characters with letters and numbers.
            </div>

            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? 'Updating…' : '🔑 Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────
   PROFILE HISTORY
   ────────────────────────────────────── */
export function ProfileHistory() {
  const { user, isCustomer } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [tab, setTab]           = useState('bought');

  useEffect(() => {
    bookingService.getMyBookings()
      .then(r => setBookings(r.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const bought = bookings.filter(b => b.buyerEmail  === user?.email);
  const sold   = bookings.filter(b => b.sellerEmail === user?.email);

  const tabs = isCustomer
    ? [{ key: 'bought', label: 'My Purchases', icon: '🛒' }]
    : [
        { key: 'bought', label: 'Plots Bought', icon: '🛒' },
        { key: 'sold',   label: 'Plots Sold',   icon: '💰' },
      ];

  const data = tab === 'bought' ? bought : sold;

  if (loading) return <div className="spinner" />;

  return (
    <div className="container page">
      <h1 className="page-title">History</h1>

      <div className="grid-4" style={{ marginBottom: 28 }}>
        {[
          { label: 'Total Bookings', value: bookings.length, icon: '📋' },
          { label: 'Confirmed',      value: bookings.filter(b => b.status === 'CONFIRMED').length, icon: '✅' },
          { label: 'Pending',        value: bookings.filter(b => b.status === 'PENDING').length,   icon: '⏳' },
          { label: 'Cancelled',      value: bookings.filter(b => b.status === 'CANCELLED').length, icon: '❌' },
        ].map((s, i) => (
          <div key={i} className="stat-chip">
            <div style={{ fontSize: 24 }}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {tabs.length > 1 && (
        <div style={{ display: 'flex', gap: 4, marginBottom: 20 }}>
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              style={{
                padding: '9px 20px', borderRadius: 10, border: '1.5px solid',
                borderColor: tab === t.key ? 'var(--primary)' : 'var(--border)',
                background:  tab === t.key ? 'rgba(99,102,241,0.15)' : 'transparent',
                color:       tab === t.key ? 'var(--primary-light)' : 'var(--text-sec)',
                cursor: 'pointer', fontWeight: 600, fontSize: 14,
                display: 'flex', alignItems: 'center', gap: 7,
              }}>
              {t.icon} {t.label}
              <span style={{ background: 'var(--bg-elevated)', borderRadius: 99, padding: '1px 8px',
                fontSize: 11, fontWeight: 700 }}>
                {t.key === 'bought' ? bought.length : sold.length}
              </span>
            </button>
          ))}
        </div>
      )}

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {data.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 48 }}>
            <div style={{ fontSize: 48, marginBottom: 12, opacity: .4 }}>📂</div>
            <p style={{ color: 'var(--text-muted)' }}>No records found.</p>
          </div>
        ) : (
          <table className="ai-table">
            <thead>
              <tr>
                <th>Ref #</th><th>Plot</th><th>Project</th>
                <th>Amount</th><th>Date</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.map(b => (
                <tr key={b.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{b.referenceNumber}</td>
                  <td style={{ fontWeight: 600 }}>Plot {b.plotNumber}</td>
                  <td style={{ color: 'var(--text-sec)', fontSize: 13 }}>{b.projectName || '—'}</td>
                  <td style={{ color: 'var(--accent)', fontWeight: 600 }}>
                    ₹{b.totalAmount?.toLocaleString() || '—'}
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                    {b.createdAt ? new Date(b.createdAt).toLocaleDateString('en-IN') : '—'}
                  </td>
                  <td>
                    <span className={`badge badge-${b.status?.toLowerCase()}`}>{b.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const avatarStyle = {
  width: 64, height: 64, borderRadius: '50%',
  background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontSize: 22, fontWeight: 700, color: '#fff', flexShrink: 0,
};