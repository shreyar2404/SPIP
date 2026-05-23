// src/pages/bookings/BuilderBookings.jsx
// Builder view: all bookings across their projects — shows customer name, phone, cancel or mark as sold
import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { bookingService } from '../../services/bookingService';

const STATUS_META = {
  PENDING:   { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)',   label: 'Pending',   icon: '⏳' },
  CONFIRMED: { color: '#10b981', bg: 'rgba(16,185,129,0.12)',   label: 'Confirmed', icon: '✅' },
  CANCELLED: { color: '#ef4444', bg: 'rgba(239,68,68,0.12)',    label: 'Cancelled', icon: '❌' },
  EXPIRED:   { color: '#6b7280', bg: 'rgba(107,114,128,0.12)', label: 'Expired',   icon: '🕐' },
  SOLD:      { color: '#6366f1', bg: 'rgba(99,102,241,0.12)',   label: 'Sold',      icon: '🏠' },
};

export default function BuilderBookings() {
  const [bookings, setBookings]       = useState([]);
  const [loading, setLoading]         = useState(true);
  const [filter, setFilter]           = useState('ALL');
  const [search, setSearch]           = useState('');
  const [actionModal, setActionModal] = useState(null); // { booking, type: 'cancel'|'sold' }
  const [reason, setReason]           = useState('');
  const [acting, setActing]           = useState(false);

  const load = () => {
    setLoading(true);
    bookingService.getBuilderBookings()
      .then(r => setBookings(r.data.data || []))
      .catch(() => toast.error('Failed to load bookings'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = bookings.filter(b => {
    const matchStatus = filter === 'ALL' || b.status === filter;
    const q = search.toLowerCase();
    const matchSearch = !q
      || b.referenceNumber?.toLowerCase().includes(q)
      || b.customerName?.toLowerCase().includes(q)
      || b.customerPhone?.toLowerCase().includes(q)
      || b.plotNumber?.toLowerCase().includes(q)
      || b.projectName?.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const handleAction = async () => {
    if (!actionModal) return;
    setActing(true);
    try {
      if (actionModal.type === 'cancel') {
        await bookingService.cancelBooking(actionModal.booking.id, reason || 'Cancelled by builder');
        toast.success('Booking cancelled');
      } else if (actionModal.type === 'sold') {
        await bookingService.markAsSold(actionModal.booking.id);
        toast.success('Booking marked as sold');
      }
      setActionModal(null);
      setReason('');
      load();
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Action failed');
    } finally { setActing(false); }
  };

  const counts = ['ALL', 'PENDING', 'CONFIRMED', 'CANCELLED', 'EXPIRED'].reduce((acc, s) => {
    acc[s] = s === 'ALL' ? bookings.length : bookings.filter(b => b.status === s).length;
    return acc;
  }, {});

  return (
    <div className="container page">
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 className="page-title" style={{ marginBottom: 4 }}>📋 Bookings</h1>
        <p style={{ color: 'var(--text-sec)', fontSize: 14 }}>
          Manage customer bookings across all your projects
        </p>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
        {[
          { label: 'Total',     value: counts.ALL,       color: '#6366f1' },
          { label: 'Pending',   value: counts.PENDING,   color: '#f59e0b' },
          { label: 'Confirmed', value: counts.CONFIRMED, color: '#10b981' },
          { label: 'Cancelled', value: counts.CANCELLED, color: '#ef4444' },
        ].map(s => (
          <div key={s.label} style={{
            flex: '1 1 120px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 12, padding: '14px 18px',
          }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filter + Search */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <input
          className="form-control"
          style={{ flex: '1 1 220px', maxWidth: 340 }}
          placeholder="🔍  Search by ref, customer, phone, plot…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {['ALL', 'PENDING', 'CONFIRMED', 'CANCELLED', 'EXPIRED'].map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              style={{
                padding: '7px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600,
                cursor: 'pointer', border: '1.5px solid',
                borderColor: filter === s ? 'var(--primary)' : 'var(--border)',
                background: filter === s ? 'rgba(99,102,241,0.15)' : 'var(--bg-elevated)',
                color: filter === s ? 'var(--primary-light)' : 'var(--text-sec)',
                transition: 'all .15s',
              }}
            >
              {s === 'ALL' ? `All (${counts.ALL})` : `${STATUS_META[s]?.icon} ${s} (${counts[s]})`}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="spinner" />
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
          <p style={{ color: 'var(--text-sec)' }}>No bookings found.</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table className="ai-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Customer</th>
                  <th>Contact</th>
                  <th>Project / Plot</th>
                  <th>Token Amt</th>
                  <th>Total</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(b => {
                  const meta = STATUS_META[b.status] || STATUS_META.EXPIRED;
                  const canCancel = b.status === 'PENDING' || b.status === 'CONFIRMED';
                  const canSold   = b.status === 'CONFIRMED';
                  return (
                    <tr key={b.id}>
                      <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--primary-light)', fontWeight: 600 }}>
                        {b.referenceNumber}
                      </td>
                      {/* FIX: Show customer name */}
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--text)', fontSize: 13 }}>
                          {b.customerName || '—'}
                        </div>
                        {b.customerEmail && (
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{b.customerEmail}</div>
                        )}
                      </td>
                      {/* FIX: Show customer phone */}
                      <td>
                        {b.customerPhone ? (
                          <a
                            href={`tel:${b.customerPhone}`}
                            style={{ color: 'var(--primary-light)', fontSize: 13, textDecoration: 'none', fontWeight: 600 }}
                          >
                            📞 {b.customerPhone}
                          </a>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>—</span>
                        )}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{b.projectName || '—'}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Plot #{b.plotNumber}</div>
                      </td>
                      <td>₹{b.tokenAmount?.toLocaleString('en-IN')}</td>
                      <td style={{ fontWeight: 700, color: 'var(--text)' }}>
                        ₹{b.totalAmount?.toLocaleString('en-IN')}
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-sec)' }}>
                        {b.createdAt ? new Date(b.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit', month: 'short', year: 'numeric',
                        }) : '—'}
                      </td>
                      <td>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: 4,
                          padding: '4px 10px', borderRadius: 20,
                          fontSize: 11, fontWeight: 700,
                          color: meta.color, background: meta.bg,
                          border: `1px solid ${meta.color}40`,
                        }}>
                          {meta.icon} {meta.label}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {canSold && (
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => setActionModal({ booking: b, type: 'sold' })}
                            >
                              🏠 Mark Sold
                            </button>
                          )}
                          {canCancel && (
                            <button
                              className="btn btn-sm"
                              style={{
                                background: 'rgba(239,68,68,0.12)',
                                border: '1px solid rgba(239,68,68,0.3)',
                                color: '#ef4444',
                              }}
                              onClick={() => setActionModal({ booking: b, type: 'cancel' })}
                            >
                              ✕ Cancel
                            </button>
                          )}
                          {!canCancel && !canSold && (
                            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>—</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Action Modal */}
      {actionModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 999,
          background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
        }}>
          <div style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 16, padding: 28, width: '100%', maxWidth: 440,
            boxShadow: 'var(--shadow), var(--shadow-glow)',
          }}>
            <h3 style={{ color: 'var(--text)', marginBottom: 6, fontSize: 18 }}>
              {actionModal.type === 'cancel' ? '❌ Cancel Booking' : '🏠 Mark as Sold'}
            </h3>
            <p style={{ color: 'var(--text-sec)', fontSize: 13, marginBottom: 4 }}>
              Booking <strong style={{ color: 'var(--primary-light)' }}>
                {actionModal.booking.referenceNumber}
              </strong>
            </p>
            <p style={{ color: 'var(--text-sec)', fontSize: 13, marginBottom: 20 }}>
              Plot #{actionModal.booking.plotNumber} &mdash; {actionModal.booking.customerName}
              {actionModal.booking.customerPhone && (
                <span style={{ marginLeft: 8, color: 'var(--text-muted)' }}>
                  ({actionModal.booking.customerPhone})
                </span>
              )}
            </p>

            {actionModal.type === 'cancel' && (
              <div className="form-group" style={{ marginBottom: 20 }}>
                <label>Cancellation Reason</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={reason}
                  onChange={e => setReason(e.target.value)}
                  placeholder="Provide a reason for cancellation…"
                />
              </div>
            )}

            {actionModal.type === 'sold' && (
              <div style={{
                background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.25)',
                borderRadius: 10, padding: 14, marginBottom: 20,
              }}>
                <p style={{ fontSize: 13, color: '#10b981' }}>
                  ✅ This will mark the plot as <strong>SOLD</strong> and finalise the booking.
                  This action confirms the sale to the customer.
                </p>
              </div>
            )}

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button
                className="btn btn-outline"
                onClick={() => { setActionModal(null); setReason(''); }}
                disabled={acting}
              >
                Go Back
              </button>
              <button
                className="btn btn-primary"
                style={actionModal.type === 'cancel' ? {
                  background: 'rgba(239,68,68,0.15)',
                  border: '1px solid rgba(239,68,68,0.4)',
                  color: '#ef4444',
                } : {}}
                onClick={handleAction}
                disabled={acting}
              >
                {acting
                  ? <><span className="spinner" style={{ width: 14, height: 14, margin: 0, borderWidth: 2 }} /> Processing…</>
                  : actionModal.type === 'cancel' ? 'Confirm Cancel' : 'Confirm Sale'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}