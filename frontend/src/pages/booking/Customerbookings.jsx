// src/pages/bookings/CustomerBookings.jsx
// Customer view: see all their bookings and current status
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { bookingService } from '../../services/bookingService';

const STATUS_META = {
  PENDING: {
    color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)',
    icon: '⏳', label: 'Pending Payment',
    desc: 'Your plot is reserved. Complete payment before the timer expires.',
  },
  CONFIRMED: {
    color: '#10b981', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.3)',
    icon: '✅', label: 'Confirmed',
    desc: 'Your booking is confirmed. The builder will contact you soon.',
  },
  CANCELLED: {
    color: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)',
    icon: '❌', label: 'Cancelled',
    desc: 'This booking has been cancelled.',
  },
  EXPIRED: {
    color: '#6b7280', bg: 'rgba(107,114,128,0.1)', border: 'rgba(107,114,128,0.3)',
    icon: '🕐', label: 'Expired',
    desc: 'Payment window expired. The plot has been released.',
  },
  SOLD: {
    color: '#6366f1', bg: 'rgba(99,102,241,0.1)', border: 'rgba(99,102,241,0.3)',
    icon: '🏠', label: 'Sold — Yours!',
    desc: 'Congratulations! The plot is officially sold and registered to you.',
  },
};

export default function CustomerBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState('ALL');
  const navigate = useNavigate();

  useEffect(() => {
    bookingService.getMyBookings()
      .then(r => setBookings(r.data.data || []))
      .catch(() => toast.error('Failed to load bookings'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'ALL'
    ? bookings
    : bookings.filter(b => b.status === filter);

  const activeBookings   = bookings.filter(b => b.status === 'PENDING' || b.status === 'CONFIRMED');
  const confirmedCount   = bookings.filter(b => b.status === 'CONFIRMED' || b.status === 'SOLD').length;

  return (
    <div className="container page">
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 className="page-title" style={{ marginBottom: 4 }}>🏠 My Bookings</h1>
        <p style={{ color: 'var(--text-sec)', fontSize: 14 }}>
          Track the status of all your plot bookings
        </p>
      </div>

      {/* Summary cards */}
      {!loading && bookings.length > 0 && (
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
          {[
            { label: 'Total Bookings',  value: bookings.length,  color: '#6366f1' },
            { label: 'Active',          value: activeBookings.length, color: '#f59e0b' },
            { label: 'Confirmed / Sold',value: confirmedCount,  color: '#10b981' },
          ].map(s => (
            <div key={s.label} style={{
              flex: '1 1 140px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 12, padding: '14px 18px',
            }}>
              <div style={{ fontSize: 26, fontWeight: 800, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Filter tabs */}
      {!loading && bookings.length > 0 && (
        <div style={{ display: 'flex', gap: 6, marginBottom: 20, flexWrap: 'wrap' }}>
          {['ALL', 'PENDING', 'CONFIRMED', 'CANCELLED', 'EXPIRED', 'SOLD'].map(s => {
            const count = s === 'ALL' ? bookings.length : bookings.filter(b => b.status === s).length;
            if (count === 0 && s !== 'ALL') return null;
            const meta = STATUS_META[s];
            return (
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
                {s === 'ALL' ? `All (${count})` : `${meta?.icon} ${meta?.label} (${count})`}
              </button>
            );
          })}
        </div>
      )}

      {/* Booking Cards */}
      {loading ? (
        <div className="spinner" />
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>🏡</div>
          <h3 style={{ color: 'var(--text)', marginBottom: 8 }}>No Bookings Yet</h3>
          <p style={{ color: 'var(--text-sec)', marginBottom: 24 }}>
            You haven't booked any plots. Explore available listings!
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/plots')}>
            Browse Plots
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {filtered.map(b => {
            const meta = STATUS_META[b.status] || STATUS_META.EXPIRED;
            return (
              <div key={b.id} className="card" style={{
                border: `1.5px solid ${meta.border}`,
                position: 'relative', overflow: 'hidden',
              }}>
                {/* Coloured top accent */}
                <div style={{
                  position: 'absolute', top: 0, left: 0, right: 0, height: 3,
                  background: meta.color, opacity: 0.6,
                }} />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                  {/* Left: details */}
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                      <span style={{
                        padding: '4px 12px', borderRadius: 20,
                        fontSize: 12, fontWeight: 700,
                        color: meta.color, background: meta.bg,
                        border: `1px solid ${meta.border}`,
                      }}>
                        {meta.icon} {meta.label}
                      </span>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                        {b.referenceNumber}
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 10 }}>
                      {[
                        ['Plot Number', `#${b.plotNumber}`],
                        ['Token Amount', `₹${b.tokenAmount?.toLocaleString('en-IN')}`],
                        ['Total Amount', `₹${b.totalAmount?.toLocaleString('en-IN')}`],
                        ['Booked On', b.createdAt
                          ? new Date(b.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                          : '—'],
                        ...(b.confirmedAt ? [['Confirmed On', new Date(b.confirmedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })]] : []),
                      ].map(([label, value]) => (
                        <div key={label} style={{ background: 'var(--bg-elevated)', borderRadius: 8, padding: '8px 12px' }}>
                          <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 2 }}>
                            {label}
                          </div>
                          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>{value}</div>
                        </div>
                      ))}
                    </div>

                    {/* Status description */}
                    <p style={{ fontSize: 13, color: meta.color, marginTop: 12, fontStyle: 'italic' }}>
                      {meta.desc}
                    </p>

                    {/* Cancellation reason */}
                    {b.status === 'CANCELLED' && b.cancellationReason && (
                      <div style={{
                        marginTop: 10, padding: '8px 12px', borderRadius: 8,
                        background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.2)',
                        fontSize: 13, color: '#ef4444',
                      }}>
                        <strong>Reason:</strong> {b.cancellationReason}
                      </div>
                    )}
                  </div>

                  {/* Right: action */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                    {(b.status === 'CONFIRMED' || b.status === 'SOLD') && (
                      <div style={{
                        padding: '10px 16px',
                        background: 'rgba(16,185,129,0.08)',
                        border: '1px solid rgba(16,185,129,0.2)',
                        borderRadius: 10, textAlign: 'center', minWidth: 140,
                      }}>
                        <div style={{ fontSize: 24 }}>🎉</div>
                        <div style={{ fontSize: 12, color: '#10b981', fontWeight: 700, marginTop: 4 }}>
                          Plot Reserved!
                        </div>
                      </div>
                    )}
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => navigate(`/plots/${b.plotId}`)}
                    >
                      View Plot →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}