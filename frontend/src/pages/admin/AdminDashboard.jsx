// src/pages/admin/AdminDashboard.jsx
// Full admin panel: Stats → Builders → Customers → Projects → Sold Plots → Revenue
import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import { plotService } from '../../services/plotService';

// ─── Constants ───────────────────────────────────────────────────────────────
const TABS = ['Overview', 'Builders', 'Customers', 'Projects', 'Sold Plots', 'Revenue'];

const STATUS_COLOR = {
  CONFIRMED: '#2e7d32', SOLD: '#1565c0', PENDING: '#e65100',
  CANCELLED: '#c62828', EXPIRED: '#888',
  ACTIVE: '#2e7d32', DRAFT: '#888', SOLD_OUT: '#1565c0', COMPLETED: '#555',
  ADMIN: '#6a1b9a', BUILDER: '#1565c0', CUSTOMER: '#2e7d32',
};

// ─── Shared Styles ────────────────────────────────────────────────────────────
const tableStyle = { width: '100%', borderCollapse: 'collapse', fontSize: 13 };
const thStyle    = { padding: '10px 14px', textAlign: 'left', fontWeight: 700,
                     color: '#1a237e', fontSize: 12, whiteSpace: 'nowrap',
                     borderBottom: '2px solid #e8eaf6' };
const tdStyle    = { padding: '10px 14px', verticalAlign: 'middle', color: '#333' };

// ─── Reusable Components ──────────────────────────────────────────────────────
function Badge({ label }) {
  return (
    <span style={{
      background: (STATUS_COLOR[label] || '#888') + '22',
      color: STATUS_COLOR[label] || '#888',
      border: `1px solid ${STATUS_COLOR[label] || '#888'}44`,
      borderRadius: 6, padding: '2px 10px', fontSize: 11, fontWeight: 700,
    }}>{label}</span>
  );
}

function StatCard({ icon, label, value, color = '#1a237e', sub, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: '#fff', border: '1px solid #e8eaf6', borderRadius: 14,
        padding: '18px 20px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'transform 0.15s, box-shadow 0.15s',
      }}
      onMouseEnter={e => { if (onClick) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 18px rgba(0,0,0,0.10)'; }}}
      onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'; }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
        <span style={{ fontSize: 20, background: color + '18', borderRadius: 10, padding: '5px 8px' }}>{icon}</span>
        <span style={{ fontSize: 12, color: '#666', fontWeight: 600 }}>{label}</span>
        {onClick && <span style={{ marginLeft: 'auto', fontSize: 10, color: color, fontWeight: 700 }}>VIEW →</span>}
      </div>
      <div style={{ fontSize: 28, fontWeight: 800, color }}>{value ?? '—'}</div>
      {sub && <div style={{ fontSize: 11, color: '#999', marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

function SearchInput({ value, onChange, placeholder }) {
  return (
    <input
      value={value} onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      style={{
        padding: '8px 14px', borderRadius: 8, border: '1px solid #dde3f0',
        fontSize: 14, width: 240, outline: 'none', background: '#f8f9fd',
      }}
    />
  );
}

// ─── Confirm Delete Modal ─────────────────────────────────────────────────────
function ConfirmModal({ user, onConfirm, onCancel }) {
  if (!user) return null;
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999,
    }}>
      <div style={{
        background: '#fff', borderRadius: 16, padding: 32, maxWidth: 420, width: '90%',
        boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
      }}>
        <div style={{ fontSize: 40, textAlign: 'center', marginBottom: 12 }}>🗑️</div>
        <h3 style={{ textAlign: 'center', color: '#c62828', marginBottom: 8 }}>Delete Account?</h3>
        <p style={{ textAlign: 'center', color: '#555', fontSize: 14, marginBottom: 24 }}>
          This will permanently delete <strong>{user.firstName} {user.lastName}</strong> ({user.email}).<br />
          This action <strong>cannot be undone</strong>.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button onClick={onCancel} style={{
            padding: '10px 24px', borderRadius: 8, border: '1px solid #ccc',
            background: '#f5f5f5', fontWeight: 600, cursor: 'pointer', fontSize: 14,
          }}>Cancel</button>
          <button onClick={onConfirm} style={{
            padding: '10px 24px', borderRadius: 8, border: 'none',
            background: '#c62828', color: '#fff', fontWeight: 700, cursor: 'pointer', fontSize: 14,
          }}>Yes, Delete</button>
        </div>
      </div>
    </div>
  );
}

// ─── Warn Modal ───────────────────────────────────────────────────────────────
function WarnModal({ user, onConfirm, onCancel }) {
  const [msg, setMsg] = useState('');
  if (!user) return null;
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999,
    }}>
      <div style={{
        background: '#fff', borderRadius: 16, padding: 32, maxWidth: 460, width: '90%',
        boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
      }}>
        <div style={{ fontSize: 40, textAlign: 'center', marginBottom: 12 }}>⚠️</div>
        <h3 style={{ textAlign: 'center', color: '#e65100', marginBottom: 8 }}>Send Warning</h3>
        <p style={{ textAlign: 'center', color: '#555', fontSize: 14, marginBottom: 16 }}>
          To: <strong>{user.firstName} {user.lastName}</strong> ({user.email})
        </p>
        <textarea
          value={msg}
          onChange={e => setMsg(e.target.value)}
          placeholder="Type your warning message here…"
          rows={4}
          style={{
            width: '100%', padding: '10px 12px', borderRadius: 8,
            border: '1px solid #dde3f0', fontSize: 14, resize: 'vertical',
            outline: 'none', boxSizing: 'border-box',
          }}
        />
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 16 }}>
          <button onClick={onCancel} style={{
            padding: '10px 24px', borderRadius: 8, border: '1px solid #ccc',
            background: '#f5f5f5', fontWeight: 600, cursor: 'pointer', fontSize: 14,
          }}>Cancel</button>
          <button
            onClick={() => msg.trim() && onConfirm(msg.trim())}
            disabled={!msg.trim()}
            style={{
              padding: '10px 24px', borderRadius: 8, border: 'none',
              background: msg.trim() ? '#e65100' : '#ccc',
              color: '#fff', fontWeight: 700, cursor: msg.trim() ? 'pointer' : 'not-allowed',
              fontSize: 14,
            }}
          >Send Warning</button>
        </div>
      </div>
    </div>
  );
}

// ─── Toast Notification ───────────────────────────────────────────────────────
function Toast({ msg, type }) {
  if (!msg) return null;
  return (
    <div style={{
      position: 'fixed', bottom: 28, right: 28, zIndex: 99999,
      background: type === 'error' ? '#c62828' : '#2e7d32',
      color: '#fff', padding: '12px 22px', borderRadius: 10,
      fontWeight: 600, fontSize: 14, boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
      animation: 'fadeIn 0.2s ease',
    }}>
      {type === 'error' ? '❌' : '✅'} {msg}
    </div>
  );
}

// ─── Action Buttons (Delete + Warn) ──────────────────────────────────────────
function ActionButtons({ user, onDelete, onWarn }) {
  return (
    <div style={{ display: 'flex', gap: 6 }}>
      <button
        onClick={() => onWarn(user)}
        title="Send warning"
        style={{
          padding: '5px 10px', borderRadius: 6, border: '1px solid #e65100',
          background: '#fff3e0', color: '#e65100', fontWeight: 700,
          fontSize: 12, cursor: 'pointer',
        }}
      >⚠️ Warn</button>
      <button
        onClick={() => onDelete(user)}
        title="Delete account"
        style={{
          padding: '5px 10px', borderRadius: 6, border: '1px solid #c62828',
          background: '#ffebee', color: '#c62828', fontWeight: 700,
          fontSize: 12, cursor: 'pointer',
        }}
      >🗑️ Delete</button>
    </div>
  );
}

// ─── Builders Table ───────────────────────────────────────────────────────────
function BuildersTable({ users, projects, onDelete, onWarn }) {
  const [q, setQ] = useState('');
  const builders = users.filter(u => u.role === 'BUILDER');
  const filtered = builders.filter(u =>
    !q || [u.firstName, u.lastName, u.email, u.phoneNumber]
      .join(' ').toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div>
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, alignItems: 'center' }}>
        <SearchInput value={q} onChange={setQ} placeholder="Search builder…" />
        <span style={{ marginLeft: 'auto', color: '#888', fontSize: 13 }}>
          {filtered.length} builder{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={tableStyle}>
          <thead>
            <tr style={{ background: '#f0f4ff' }}>
              {['ID', 'Name', 'Email', 'Phone', 'Verified', 'Active', 'Projects', 'Joined', 'Actions'].map(h => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={9} style={{ textAlign: 'center', padding: 28, color: '#aaa' }}>No builders found</td></tr>
            ) : filtered.map(u => {
              const projectCount = projects.filter(p => p.builderEmail === u.email).length;
              return (
                <tr key={u.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={tdStyle}>{u.id}</td>
                  <td style={tdStyle}><b>{u.firstName} {u.lastName}</b></td>
                  <td style={tdStyle}>{u.email}</td>
                  <td style={tdStyle}>{u.phoneNumber || '—'}</td>
                  <td style={{ ...tdStyle, textAlign: 'center' }}>{u.isEmailVerified ? '✅' : '❌'}</td>
                  <td style={{ ...tdStyle, textAlign: 'center' }}>{u.isActive ? '✅' : '❌'}</td>
                  <td style={{ ...tdStyle, textAlign: 'center' }}>
                    <span style={{ fontWeight: 700, color: '#1565c0' }}>{projectCount}</span>
                  </td>
                  <td style={tdStyle}>{u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN') : '—'}</td>
                  <td style={tdStyle}>
                    <ActionButtons user={u} onDelete={onDelete} onWarn={onWarn} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Customers Table ──────────────────────────────────────────────────────────
function CustomersTable({ users, bookings, onDelete, onWarn }) {
  const [q, setQ] = useState('');
  const customers = users.filter(u => u.role === 'CUSTOMER');
  const filtered = customers.filter(u =>
    !q || [u.firstName, u.lastName, u.email, u.phoneNumber]
      .join(' ').toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div>
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, alignItems: 'center' }}>
        <SearchInput value={q} onChange={setQ} placeholder="Search customer…" />
        <span style={{ marginLeft: 'auto', color: '#888', fontSize: 13 }}>
          {filtered.length} customer{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={tableStyle}>
          <thead>
            <tr style={{ background: '#f0f4ff' }}>
              {['ID', 'Name', 'Email', 'Phone', 'Verified', 'Active', 'Bookings', 'Total Spent', 'Joined', 'Actions'].map(h => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={10} style={{ textAlign: 'center', padding: 28, color: '#aaa' }}>No customers found</td></tr>
            ) : filtered.map(u => {
              const userBookings = bookings.filter(b => b.customerId === u.id);
              const confirmed = userBookings.filter(b => b.status === 'CONFIRMED' || b.status === 'SOLD');
              const totalSpent = confirmed.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
              return (
                <tr key={u.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={tdStyle}>{u.id}</td>
                  <td style={tdStyle}><b>{u.firstName} {u.lastName}</b></td>
                  <td style={tdStyle}>{u.email}</td>
                  <td style={tdStyle}>{u.phoneNumber || '—'}</td>
                  <td style={{ ...tdStyle, textAlign: 'center' }}>{u.isEmailVerified ? '✅' : '❌'}</td>
                  <td style={{ ...tdStyle, textAlign: 'center' }}>{u.isActive ? '✅' : '❌'}</td>
                  <td style={{ ...tdStyle, textAlign: 'center' }}>
                    <span style={{ fontWeight: 700, color: '#e65100' }}>{u.bookingCount}</span>
                  </td>
                  <td style={tdStyle}>
                    {totalSpent > 0
                      ? <span style={{ fontWeight: 700, color: '#1b5e20' }}>₹{totalSpent.toLocaleString('en-IN')}</span>
                      : <span style={{ color: '#aaa' }}>—</span>
                    }
                  </td>
                  <td style={tdStyle}>{u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN') : '—'}</td>
                  <td style={tdStyle}>
                    <ActionButtons user={u} onDelete={onDelete} onWarn={onWarn} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Project Plots Modal ──────────────────────────────────────────────────────
function ProjectPlotsModal({ project, onClose }) {
  const [plots, setPlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    if (!project) return;
    plotService.getByProject(project.id)
      .then(r => setPlots(r.data?.data || r.data || []))
      .catch(() => setPlots([]))
      .finally(() => setLoading(false));
  }, [project]);

  if (!project) return null;

  const filtered = plots.filter(p => {
    const matchQ = !q || [p.plotNumber, p.facingDirection, p.plotType]
      .join(' ').toLowerCase().includes(q.toLowerCase());
    const matchS = statusFilter === 'ALL' || p.status === statusFilter;
    return matchQ && matchS;
  });

  const available = plots.filter(p => p.status === 'AVAILABLE').length;
  const sold = plots.filter(p => p.status === 'SOLD' || p.status === 'BOOKED').length;

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999,
    }} onClick={onClose}>
      <div style={{
        background: '#fff', borderRadius: 18, width: '90%', maxWidth: 860,
        maxHeight: '88vh', display: 'flex', flexDirection: 'column',
        boxShadow: '0 24px 64px rgba(0,0,0,0.22)', overflow: 'hidden',
      }} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #1a237e, #283593)',
          padding: '20px 28px', display: 'flex', alignItems: 'center', gap: 16,
        }}>
          <div style={{ flex: 1 }}>
            <div style={{ color: '#9fa8da', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              🏘️ PROJECT PLOTS
            </div>
            <div style={{ color: '#fff', fontSize: 20, fontWeight: 800 }}>{project.projectName}</div>
            <div style={{ color: '#c5cae9', fontSize: 13, marginTop: 4 }}>
              {project.city}, {project.state} &nbsp;·&nbsp; Builder: {project.builderName}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 20, textAlign: 'center' }}>
            {[
              { label: 'Total', val: plots.length, color: '#fff' },
              { label: 'Available', val: available, color: '#69f0ae' },
              { label: 'Sold/Booked', val: sold, color: '#ffab40' },
            ].map(({ label, val, color }) => (
              <div key={label}>
                <div style={{ color, fontSize: 24, fontWeight: 800 }}>{loading ? '…' : val}</div>
                <div style={{ color: '#9fa8da', fontSize: 11 }}>{label}</div>
              </div>
            ))}
          </div>
          <button onClick={onClose} style={{
            background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: '50%',
            width: 36, height: 36, cursor: 'pointer', color: '#fff', fontSize: 18,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>✕</button>
        </div>

        {/* Filters */}
        <div style={{
          padding: '14px 24px', borderBottom: '1px solid #e8eaf6',
          display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center',
          background: '#f8f9fd',
        }}>
          <input
            value={q} onChange={e => setQ(e.target.value)}
            placeholder="Search plot number, facing…"
            style={{
              padding: '7px 12px', borderRadius: 8, border: '1px solid #dde3f0',
              fontSize: 13, width: 220, outline: 'none',
            }}
          />
          {['ALL', 'AVAILABLE', 'BOOKED', 'SOLD'].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)} style={{
              padding: '5px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600,
              cursor: 'pointer', border: '1px solid #dde3f0',
              background: statusFilter === s ? '#1a237e' : '#fff',
              color: statusFilter === s ? '#fff' : '#555',
            }}>{s}</button>
          ))}
          <span style={{ marginLeft: 'auto', color: '#888', fontSize: 12 }}>
            {filtered.length} plot{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Table */}
        <div style={{ overflowY: 'auto', flex: 1 }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 48, color: '#aaa' }}>Loading plots…</div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 48, color: '#aaa' }}>No plots found</div>
          ) : (
            <table style={{ ...tableStyle, fontSize: 13 }}>
              <thead style={{ position: 'sticky', top: 0, background: '#f0f4ff', zIndex: 1 }}>
                <tr>
                  {['Plot #', 'Area (sqft)', 'Dimensions', 'Facing', 'Type', 'Road Facing', 'Price/sqft', 'Total Price', 'Status'].map(h => (
                    <th key={h} style={thStyle}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id} style={{ borderBottom: '1px solid #f0f0f0' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#f8f9ff'}
                    onMouseLeave={e => e.currentTarget.style.background = ''}
                  >
                    <td style={{ ...tdStyle, fontWeight: 800, color: '#1a237e' }}>{p.plotNumber}</td>
                    <td style={tdStyle}>{p.areaSqft ? Number(p.areaSqft).toLocaleString('en-IN') : '—'}</td>
                    <td style={tdStyle}>{p.lengthFt && p.breadthFt ? `${p.lengthFt}×${p.breadthFt}` : '—'}</td>
                    <td style={tdStyle}>{p.facingDirection?.replace(/_/g, ' ') || '—'}</td>
                    <td style={tdStyle}>{p.plotType?.replace(/_/g, ' ') || (p.cornerPlot ? '🏆 Corner' : 'Regular')}</td>
                    <td style={{ ...tdStyle, textAlign: 'center' }}>{p.roadFacing ? '✅' : '—'}</td>
                    <td style={tdStyle}>{p.pricePerSqft ? `₹${Number(p.pricePerSqft).toLocaleString('en-IN')}` : '—'}</td>
                    <td style={{ ...tdStyle, fontWeight: 700, color: '#1b5e20' }}>
                      {p.totalPrice ? `₹${Number(p.totalPrice).toLocaleString('en-IN')}` : '—'}
                    </td>
                    <td style={tdStyle}><Badge label={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Booking Detail Modal ─────────────────────────────────────────────────────
function BookingDetailModal({ booking, onClose }) {
  if (!booking) return null;

  const rows = [
    ['Reference #',      booking.referenceNumber || booking.id],
    ['Customer Name',    booking.customerName],
    ['Customer Email',   booking.customerEmail],
    ['Customer Phone',   booking.customerPhone || '—'],
    ['Plot Number',      booking.plotNumber],
    ['Project',          booking.projectName],
    ['City',             `${booking.city || '—'}, ${booking.state || ''}`],
    ['Plot Area',        booking.areaSqft ? `${Number(booking.areaSqft).toLocaleString('en-IN')} sqft` : '—'],
    ['Price / sqft',     booking.pricePerSqft ? `₹${Number(booking.pricePerSqft).toLocaleString('en-IN')}` : '—'],
    ['Total Amount',     booking.totalAmount ? `₹${Number(booking.totalAmount).toLocaleString('en-IN')}` : '—'],
    ['Token / Advance',  booking.tokenAmount > 0 ? `₹${Number(booking.tokenAmount).toLocaleString('en-IN')}` : '—'],
    ['Payment Method',   booking.paymentMethod || '—'],
    ['Transaction ID',   booking.transactionId || '—'],
    ['Booking Status',   booking.status],
    ['Booked On',        booking.createdAt ? new Date(booking.createdAt).toLocaleString('en-IN') : '—'],
    ['Builder Name',     booking.builderName || '—'],
  ];

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999,
    }} onClick={onClose}>
      <div style={{
        background: '#fff', borderRadius: 18, width: '90%', maxWidth: 580,
        maxHeight: '88vh', display: 'flex', flexDirection: 'column',
        boxShadow: '0 24px 64px rgba(0,0,0,0.22)', overflow: 'hidden',
      }} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #1b5e20, #2e7d32)',
          padding: '20px 28px', display: 'flex', alignItems: 'flex-start', gap: 16,
        }}>
          <div style={{ flex: 1 }}>
            <div style={{ color: '#a5d6a7', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              💰 BOOKING REVENUE DETAILS
            </div>
            <div style={{ color: '#fff', fontSize: 22, fontWeight: 800 }}>
              ₹{Number(booking.totalAmount).toLocaleString('en-IN')}
            </div>
            <div style={{ color: '#c8e6c9', fontSize: 13, marginTop: 4 }}>
              Plot {booking.plotNumber} · {booking.projectName}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <Badge label={booking.status} />
          </div>
          <button onClick={onClose} style={{
            background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: '50%',
            width: 36, height: 36, cursor: 'pointer', color: '#fff', fontSize: 18,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>✕</button>
        </div>

        {/* Content */}
        <div style={{ overflowY: 'auto', padding: '20px 28px', flex: 1 }}>
          {/* Revenue breakdown */}
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24,
          }}>
            {[
              { label: 'Total Sale Value', val: `₹${Number(booking.totalAmount || 0).toLocaleString('en-IN')}`, color: '#1b5e20', bg: '#e8f5e9' },
              { label: 'Token / Advance Paid', val: booking.tokenAmount > 0 ? `₹${Number(booking.tokenAmount).toLocaleString('en-IN')}` : '—', color: '#e65100', bg: '#fff3e0' },
              { label: 'Balance Remaining', val: `₹${Number((booking.totalAmount || 0) - (booking.tokenAmount || 0)).toLocaleString('en-IN')}`, color: '#1565c0', bg: '#e3f2fd' },
              { label: 'Payment Method', val: booking.paymentMethod?.replace(/_/g, ' ') || '—', color: '#6a1b9a', bg: '#f3e5f5' },
            ].map(({ label, val, color, bg }) => (
              <div key={label} style={{ background: bg, borderRadius: 10, padding: '14px 16px' }}>
                <div style={{ fontSize: 11, color: '#777', fontWeight: 600, marginBottom: 6 }}>{label}</div>
                <div style={{ fontSize: 18, fontWeight: 800, color }}>{val}</div>
              </div>
            ))}
          </div>

          {/* Full details table */}
          <div style={{ border: '1px solid #e8eaf6', borderRadius: 10, overflow: 'hidden' }}>
            {rows.map(([label, val], i) => (
              <div key={label} style={{
                display: 'flex', alignItems: 'center',
                padding: '10px 16px',
                background: i % 2 === 0 ? '#f8f9fd' : '#fff',
                borderBottom: i < rows.length - 1 ? '1px solid #e8eaf6' : 'none',
              }}>
                <span style={{ width: '45%', fontSize: 12, color: '#777', fontWeight: 600 }}>{label}</span>
                <span style={{ fontSize: 13, color: '#222', fontWeight: 500 }}>
                  {label === 'Booking Status' ? <Badge label={String(val)} /> : String(val)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Revenue Analytics ────────────────────────────────────────────────────────
function RevenueAnalytics({ bookings, projects }) {
  const confirmed = bookings.filter(b => b.status === 'CONFIRMED' || b.status === 'SOLD');
  const totalRevenue = confirmed.reduce((s, b) => s + (b.totalAmount || 0), 0);
  const totalToken   = confirmed.reduce((s, b) => s + (b.tokenAmount || 0), 0);

  // Revenue by project
  const byProject = {};
  confirmed.forEach(b => {
    const key = b.projectName || 'Unknown';
    byProject[key] = (byProject[key] || 0) + (b.totalAmount || 0);
  });
  const projectRevenue = Object.entries(byProject)
    .sort((a, b) => b[1] - a[1]);

  // Revenue by month (last 12 months)
  const byMonth = {};
  confirmed.forEach(b => {
    if (!b.createdAt) return;
    const d = new Date(b.createdAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    byMonth[key] = (byMonth[key] || 0) + (b.totalAmount || 0);
  });
  const monthEntries = Object.entries(byMonth).sort((a, b) => a[0].localeCompare(b[0])).slice(-12);
  const maxMonthVal = Math.max(...monthEntries.map(([, v]) => v), 1);

  // Revenue by payment method
  const byMethod = {};
  confirmed.forEach(b => {
    const key = (b.paymentMethod || 'UNKNOWN').replace(/_/g, ' ');
    byMethod[key] = (byMethod[key] || 0) + (b.totalAmount || 0);
  });
  const methodEntries = Object.entries(byMethod).sort((a, b) => b[1] - a[1]);
  const methodColors = ['#1a237e', '#2e7d32', '#e65100', '#6a1b9a', '#00695c', '#c62828'];

  const maxProjectVal = Math.max(...projectRevenue.map(([, v]) => v), 1);

  return (
    <div>
      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px,1fr))', gap: 14, marginBottom: 28 }}>
        {[
          { icon: '💰', label: 'Total Revenue',       val: `₹${totalRevenue.toLocaleString('en-IN')}`, color: '#1b5e20', bg: '#e8f5e9' },
          { icon: '🔖', label: 'Token / Advance',     val: `₹${totalToken.toLocaleString('en-IN')}`, color: '#e65100', bg: '#fff3e0' },
          { icon: '📊', label: 'Confirmed Sales',      val: confirmed.length, color: '#1565c0', bg: '#e3f2fd' },
          { icon: '🏘️', label: 'Projects with Sales', val: Object.keys(byProject).length, color: '#6a1b9a', bg: '#f3e5f5' },
          { icon: '📈', label: 'Avg Sale Value',      val: confirmed.length ? `₹${Math.round(totalRevenue / confirmed.length).toLocaleString('en-IN')}` : '—', color: '#00695c', bg: '#e0f2f1' },
          { icon: '💳', label: 'Balance (Unpaid)',    val: `₹${(totalRevenue - totalToken).toLocaleString('en-IN')}`, color: '#c62828', bg: '#ffebee' },
        ].map(({ icon, label, val, color, bg }) => (
          <div key={label} style={{ background: bg, borderRadius: 12, padding: '18px 20px', border: `1px solid ${color}22` }}>
            <div style={{ fontSize: 22, marginBottom: 8 }}>{icon}</div>
            <div style={{ fontSize: 11, color: '#777', fontWeight: 600, marginBottom: 6 }}>{label}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color }}>{val}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* Revenue by Month bar chart */}
        <div style={{ background: '#fff', border: '1px solid #e8eaf6', borderRadius: 14, padding: 20 }}>
          <h4 style={{ color: '#1a237e', marginBottom: 16, fontSize: 14 }}>📅 Monthly Revenue</h4>
          {monthEntries.length === 0 ? (
            <p style={{ color: '#aaa', textAlign: 'center', padding: 20 }}>No data yet</p>
          ) : (
            <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end', height: 160 }}>
              {monthEntries.map(([month, val]) => {
                const pct = (val / maxMonthVal) * 100;
                const [yr, mo] = month.split('-');
                const label = new Date(+yr, +mo - 1).toLocaleString('default', { month: 'short', year: '2-digit' });
                return (
                  <div key={month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <div style={{ fontSize: 9, color: '#888', whiteSpace: 'nowrap' }}>
                      ₹{val >= 1e5 ? (val / 1e5).toFixed(1) + 'L' : (val / 1e3).toFixed(0) + 'K'}
                    </div>
                    <div style={{
                      width: '100%', height: `${pct}%`, minHeight: 4,
                      background: 'linear-gradient(180deg, #3949ab, #1a237e)',
                      borderRadius: '4px 4px 0 0', transition: 'height 0.3s',
                      cursor: 'default',
                    }} title={`${label}: ₹${val.toLocaleString('en-IN')}`} />
                    <div style={{ fontSize: 9, color: '#888', whiteSpace: 'nowrap' }}>{label}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Revenue by Payment Method */}
        <div style={{ background: '#fff', border: '1px solid #e8eaf6', borderRadius: 14, padding: 20 }}>
          <h4 style={{ color: '#1a237e', marginBottom: 16, fontSize: 14 }}>💳 By Payment Method</h4>
          {methodEntries.length === 0 ? (
            <p style={{ color: '#aaa', textAlign: 'center', padding: 20 }}>No data yet</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {methodEntries.map(([method, val], i) => {
                const total = methodEntries.reduce((s, [, v]) => s + v, 0);
                const pct = Math.round((val / total) * 100);
                return (
                  <div key={method}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                      <span style={{ fontWeight: 600 }}>{method}</span>
                      <span style={{ color: '#555' }}>₹{val.toLocaleString('en-IN')} <span style={{ color: '#aaa' }}>({pct}%)</span></span>
                    </div>
                    <div style={{ height: 10, background: '#f0f0f0', borderRadius: 6, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', width: `${pct}%`,
                        background: methodColors[i % methodColors.length],
                        borderRadius: 6, transition: 'width 0.4s',
                      }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Revenue by Project */}
      <div style={{ background: '#fff', border: '1px solid #e8eaf6', borderRadius: 14, padding: 20, marginBottom: 24 }}>
        <h4 style={{ color: '#1a237e', marginBottom: 16, fontSize: 14 }}>🏘️ Revenue by Project</h4>
        {projectRevenue.length === 0 ? (
          <p style={{ color: '#aaa', textAlign: 'center', padding: 20 }}>No sales data yet</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {projectRevenue.map(([name, val], i) => {
              const pct = Math.round((val / maxProjectVal) * 100);
              const count = confirmed.filter(b => b.projectName === name).length;
              return (
                <div key={name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, marginBottom: 5 }}>
                    <span style={{ fontWeight: 700 }}>{name}</span>
                    <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                      <span style={{ fontSize: 11, color: '#888' }}>{count} sale{count !== 1 ? 's' : ''}</span>
                      <span style={{ fontWeight: 700, color: '#1b5e20' }}>₹{val.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                  <div style={{ height: 12, background: '#f0f4ff', borderRadius: 8, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', width: `${pct}%`,
                      background: `linear-gradient(90deg, ${['#1a237e','#1b5e20','#6a1b9a','#e65100','#00695c'][i % 5]}, ${['#3949ab','#2e7d32','#8e24aa','#f57c00','#00897b'][i % 5]})`,
                      borderRadius: 8, transition: 'width 0.4s',
                    }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Detailed transaction table */}
      <div style={{ background: '#fff', border: '1px solid #e8eaf6', borderRadius: 14, padding: 20 }}>
        <h4 style={{ color: '#1a237e', marginBottom: 14, fontSize: 14 }}>📋 All Confirmed Transactions</h4>
        {confirmed.length === 0 ? (
          <p style={{ color: '#aaa', textAlign: 'center', padding: 20 }}>No confirmed transactions yet</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ ...tableStyle, fontSize: 12 }}>
              <thead>
                <tr style={{ background: '#f0f4ff' }}>
                  {['Ref #', 'Customer', 'Plot', 'Project', 'Sale Value', 'Token', 'Balance', 'Method', 'Date'].map(h => (
                    <th key={h} style={thStyle}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...confirmed].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map(b => (
                  <tr key={b.id} style={{ borderBottom: '1px solid #f0f0f0' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#f8f9ff'}
                    onMouseLeave={e => e.currentTarget.style.background = ''}
                  >
                    <td style={{ ...tdStyle, fontFamily: 'monospace', fontSize: 10 }}>{b.referenceNumber || b.id}</td>
                    <td style={tdStyle}>
                      <div style={{ fontWeight: 600 }}>{b.customerName}</div>
                      <div style={{ fontSize: 10, color: '#888' }}>{b.customerEmail}</div>
                    </td>
                    <td style={{ ...tdStyle, fontWeight: 700 }}>{b.plotNumber}</td>
                    <td style={tdStyle}>{b.projectName}</td>
                    <td style={{ ...tdStyle, fontWeight: 800, color: '#1b5e20' }}>
                      ₹{Number(b.totalAmount).toLocaleString('en-IN')}
                    </td>
                    <td style={{ ...tdStyle, color: '#e65100', fontWeight: 600 }}>
                      {b.tokenAmount > 0 ? `₹${Number(b.tokenAmount).toLocaleString('en-IN')}` : '—'}
                    </td>
                    <td style={{ ...tdStyle, color: '#c62828', fontWeight: 600 }}>
                      ₹{Number((b.totalAmount || 0) - (b.tokenAmount || 0)).toLocaleString('en-IN')}
                    </td>
                    <td style={tdStyle}>{b.paymentMethod?.replace(/_/g, ' ') || '—'}</td>
                    <td style={tdStyle}>{b.createdAt ? new Date(b.createdAt).toLocaleDateString('en-IN') : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Projects Table ───────────────────────────────────────────────────────────
function ProjectsTable({ projects }) {
  const [q, setQ] = useState('');
  const [viewProject, setViewProject] = useState(null);

  const filtered = projects.filter(p =>
    !q || [p.projectName, p.city, p.builderName, p.builderEmail]
      .join(' ').toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div>
      <ProjectPlotsModal project={viewProject} onClose={() => setViewProject(null)} />
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, alignItems: 'center' }}>
        <SearchInput value={q} onChange={setQ} placeholder="Search project / city / builder…" />
        <span style={{ marginLeft: 'auto', color: '#888', fontSize: 13 }}>
          {filtered.length} project{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={tableStyle}>
          <thead>
            <tr style={{ background: '#f0f4ff' }}>
              {['ID', 'Project Name', 'City', 'Builder', 'Price/sqft', 'Plots (Total/Available)', 'Sold', 'Status', 'Created', 'Actions'].map(h => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={10} style={{ textAlign: 'center', padding: 28, color: '#aaa' }}>No projects found</td></tr>
            ) : filtered.map(p => (
              <tr key={p.id} style={{ borderBottom: '1px solid #f0f0f0' }}
                onMouseEnter={e => e.currentTarget.style.background = '#f8f9ff'}
                onMouseLeave={e => e.currentTarget.style.background = ''}
              >
                <td style={tdStyle}>{p.id}</td>
                <td style={tdStyle}><b>{p.projectName}</b></td>
                <td style={tdStyle}>{p.city}, {p.state}</td>
                <td style={tdStyle}>
                  <div style={{ fontSize: 13 }}>{p.builderName}</div>
                  <div style={{ fontSize: 11, color: '#888' }}>{p.builderEmail}</div>
                </td>
                <td style={tdStyle}>₹{p.pricePerSqft?.toLocaleString('en-IN')}</td>
                <td style={{ ...tdStyle, textAlign: 'center' }}>
                  {p.totalPlots} / <span style={{ color: '#2e7d32', fontWeight: 700 }}>{p.availablePlots}</span>
                </td>
                <td style={{ ...tdStyle, textAlign: 'center' }}>
                  <span style={{ fontWeight: 700, color: '#1565c0' }}>{p.confirmedBookings}</span>
                  <span style={{ color: '#aaa', fontSize: 11 }}> / {p.totalBookings}</span>
                </td>
                <td style={tdStyle}><Badge label={p.status} /></td>
                <td style={tdStyle}>{p.createdAt ? new Date(p.createdAt).toLocaleDateString('en-IN') : '—'}</td>
                <td style={tdStyle}>
                  <button
                    onClick={() => setViewProject(p)}
                    style={{
                      padding: '6px 14px', borderRadius: 8, border: 'none',
                      background: 'linear-gradient(135deg, #1a237e, #3949ab)',
                      color: '#fff', fontWeight: 700, fontSize: 12,
                      cursor: 'pointer', whiteSpace: 'nowrap',
                      boxShadow: '0 2px 6px rgba(26,35,126,0.3)',
                    }}
                  >
                    🏗️ View Plots
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Sold Plots Table ─────────────────────────────────────────────────────────
function SoldPlotsTable({ bookings }) {
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [detailBooking, setDetailBooking] = useState(null);

  const soldBookings = bookings.filter(b =>
    b.status === 'CONFIRMED' || b.status === 'SOLD' ||
    b.status === 'PENDING'
  );

  const filtered = soldBookings.filter(b => {
    const matchStatus = statusFilter === 'ALL' || b.status === statusFilter;
    const matchQ = !q || [b.referenceNumber, b.customerName, b.customerEmail,
      b.projectName, b.plotNumber, b.city]
      .join(' ').toLowerCase().includes(q.toLowerCase());
    return matchStatus && matchQ;
  });

  const totalRevenue = filtered
    .filter(b => b.status === 'CONFIRMED' || b.status === 'SOLD')
    .reduce((sum, b) => sum + (b.totalAmount || 0), 0);

  return (
    <div>
      <BookingDetailModal booking={detailBooking} onClose={() => setDetailBooking(null)} />

      {/* Revenue Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 100%)',
        borderRadius: 12, padding: '16px 22px', marginBottom: 20,
        display: 'flex', alignItems: 'center', gap: 16,
      }}>
        <span style={{ fontSize: 28 }}>💰</span>
        <div>
          <div style={{ color: '#a5d6a7', fontSize: 12, fontWeight: 600 }}>
            Revenue from filtered results
          </div>
          <div style={{ color: '#fff', fontSize: 24, fontWeight: 800 }}>
            ₹{totalRevenue.toLocaleString('en-IN')}
          </div>
        </div>
        <div style={{ marginLeft: 'auto', color: '#c8e6c9', fontSize: 13 }}>
          {filtered.filter(b => b.status === 'CONFIRMED' || b.status === 'SOLD').length} confirmed sales
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <SearchInput value={q} onChange={setQ} placeholder="Search customer / plot / project…" />
        {['ALL', 'CONFIRMED', 'SOLD', 'PENDING'].map(s => (
          <button key={s} onClick={() => setStatusFilter(s)} style={{
            padding: '6px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600,
            cursor: 'pointer', border: '1px solid #dde3f0',
            background: statusFilter === s ? '#1a237e' : '#f8f9fd',
            color: statusFilter === s ? '#fff' : '#444',
          }}>{s}</button>
        ))}
        <span style={{ marginLeft: 'auto', color: '#888', fontSize: 13 }}>
          {filtered.length} record{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={tableStyle}>
          <thead>
            <tr style={{ background: '#f0f4ff' }}>
              {['Ref #', 'Customer', 'Phone', 'Plot #', 'Project', 'City', 'Amount', 'Token Paid', 'Status', 'Date', 'Details'].map(h => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={11} style={{ textAlign: 'center', padding: 28, color: '#aaa' }}>No records found</td></tr>
            ) : filtered.map(b => (
              <tr key={b.id} style={{ borderBottom: '1px solid #f0f0f0' }}
                onMouseEnter={e => e.currentTarget.style.background = '#f8f9ff'}
                onMouseLeave={e => e.currentTarget.style.background = ''}
              >
                <td style={{ ...tdStyle, fontFamily: 'monospace', fontSize: 11 }}>{b.referenceNumber || b.id}</td>
                <td style={tdStyle}>
                  <div style={{ fontWeight: 600 }}>{b.customerName}</div>
                  <div style={{ fontSize: 11, color: '#888' }}>{b.customerEmail}</div>
                </td>
                <td style={tdStyle}>{b.customerPhone || '—'}</td>
                <td style={{ ...tdStyle, fontWeight: 700 }}>{b.plotNumber}</td>
                <td style={tdStyle}><b>{b.projectName}</b></td>
                <td style={tdStyle}>{b.city}</td>
                <td style={tdStyle}>
                  <span style={{ fontWeight: 800, color: '#1b5e20', fontSize: 14 }}>
                    ₹{b.totalAmount?.toLocaleString('en-IN')}
                  </span>
                </td>
                <td style={tdStyle}>
                  {b.tokenAmount > 0
                    ? <span style={{ color: '#e65100', fontWeight: 600 }}>₹{b.tokenAmount?.toLocaleString('en-IN')}</span>
                    : <span style={{ color: '#aaa' }}>—</span>
                  }
                </td>
                <td style={tdStyle}><Badge label={b.status} /></td>
                <td style={tdStyle}>{b.createdAt ? new Date(b.createdAt).toLocaleDateString('en-IN') : '—'}</td>
                <td style={tdStyle}>
                  <button
                    onClick={() => setDetailBooking(b)}
                    style={{
                      padding: '6px 14px', borderRadius: 8, border: 'none',
                      background: 'linear-gradient(135deg, #1b5e20, #2e7d32)',
                      color: '#fff', fontWeight: 700, fontSize: 12,
                      cursor: 'pointer', whiteSpace: 'nowrap',
                      boxShadow: '0 2px 6px rgba(27,94,32,0.3)',
                    }}
                  >
                    💰 View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const [stats, setStats]       = useState(null);
  const [users, setUsers]       = useState([]);
  const [projects, setProjects] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  // Read tab from URL query param using React Router — re-renders on Link navigation
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const tab = searchParams.get('tab') || 'Overview';

  // Modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [warnTarget,   setWarnTarget]   = useState(null);

  // Toast state
  const [toast, setToast] = useState({ msg: '', type: 'success' });
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: '', type: 'success' }), 3000);
  };

  const loadData = useCallback(async () => {
    try {
      const [sRes, uRes, pRes, bRes] = await Promise.all([
        adminService.getStats(),
        adminService.getAllUsers(),
        adminService.getAllProjects(),
        adminService.getAllBookings(),
      ]);
      setStats(sRes.data.data);
      setUsers(uRes.data.data || []);
      setProjects(pRes.data.data || []);
      setBookings(bRes.data.data || []);
    } catch (err) {
      setError(err?.response?.data?.error || 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  // ── Delete handler ───────────────────────────────────────────────
  const handleDeleteConfirm = async () => {
    try {
      await adminService.deleteUser(deleteTarget.id);
      setUsers(prev => prev.filter(u => u.id !== deleteTarget.id));
      showToast(`${deleteTarget.firstName} ${deleteTarget.lastName}'s account deleted.`);
    } catch (err) {
      showToast(err?.response?.data?.error || 'Delete failed.', 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  // ── Warn handler ─────────────────────────────────────────────────
  const handleWarnConfirm = async (message) => {
    try {
      await adminService.warnUser(warnTarget.id, message);
      showToast(`Warning sent to ${warnTarget.firstName} ${warnTarget.lastName}.`);
    } catch (err) {
      showToast(err?.response?.data?.error || 'Warning failed.', 'error');
    } finally {
      setWarnTarget(null);
    }
  };

  if (loading) return <div className="spinner" style={{ marginTop: 80 }} />;
  if (error) return (
    <div className="container page" style={{ textAlign: 'center', paddingTop: 60 }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>⚠️</div>
      <h3 style={{ color: '#c62828' }}>{error}</h3>
    </div>
  );

  const builders  = users.filter(u => u.role === 'BUILDER');
  const customers = users.filter(u => u.role === 'CUSTOMER');
  const soldPlots = bookings.filter(b => b.status === 'CONFIRMED' || b.status === 'SOLD' || b.status === 'PENDING');

  return (
    <div className="container page">
      {/* Modals */}
      <ConfirmModal
        user={deleteTarget}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
      <WarnModal
        user={warnTarget}
        onConfirm={handleWarnConfirm}
        onCancel={() => setWarnTarget(null)}
      />
      <Toast msg={toast.msg} type={toast.type} />

      {/* Stats Grid — clickable cards navigate to tabs */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(155px,1fr))', gap: 12, marginBottom: 28 }}>
          <StatCard icon="🏗️"  label="Builders"       value={stats.totalBuilders}   color="#1565c0" />
          <StatCard icon="🧑‍💼" label="Customers"      value={stats.totalCustomers}  color="#2e7d32" />
          <StatCard icon="🏘️"  label="Projects"       value={stats.totalProjects}   color="#6a1b9a" />
          <StatCard icon="🗂️"  label="Total Plots"    value={stats.totalPlots}      color="#00695c" />
          <StatCard icon="🏠"  label="Sold / Booked"  value={stats.confirmedBookings} color="#1565c0" />
          <StatCard icon="⏳"  label="Pending"        value={stats.pendingBookings} color="#e65100" />
          <StatCard
            icon="💰" label="Total Revenue"
            value={'₹' + (stats.totalRevenue?.toLocaleString('en-IN') || '0')}
            color="#1b5e20"
            sub="confirmed bookings"
          />
        </div>
      )}

      {/* Tab Content */}
      <div style={{
        background: '#fff', border: '1px solid #e8eaf6',
        borderRadius: 14, padding: 24,
        boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
      }}>

        {/* ── OVERVIEW ── */}
        {tab === 'Overview' && (
          <div>
            <h3 style={{ color: '#1a237e', marginBottom: 20 }}>🛡️ Platform Summary</h3>

            {/* Quick builder list */}
            <section style={{ marginBottom: 28 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <h4 style={{ color: '#1565c0', margin: 0 }}>🏗️ Builders ({builders.length})</h4>
                <button onClick={() => navigate('/admin?tab=Builders')} style={{
                  fontSize: 12, color: '#1565c0', background: 'none',
                  border: '1px solid #1565c0', borderRadius: 6, padding: '2px 10px', cursor: 'pointer',
                }}>View All →</button>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {builders.slice(0, 8).map(u => (
                  <div key={u.id} style={{
                    background: '#e3f2fd', borderRadius: 8, padding: '8px 14px', fontSize: 13,
                    border: '1px solid #bbdefb',
                  }}>
                    <strong>{u.firstName} {u.lastName}</strong>
                    <span style={{ color: '#888', marginLeft: 6, fontSize: 12 }}>{u.email}</span>
                  </div>
                ))}
                {builders.length === 0 && <span style={{ color: '#aaa', fontSize: 13 }}>No builders yet</span>}
                {builders.length > 8 && (
                  <div style={{ alignSelf: 'center', color: '#888', fontSize: 12 }}>
                    +{builders.length - 8} more
                  </div>
                )}
              </div>
            </section>

            {/* Quick customer list */}
            <section style={{ marginBottom: 28 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <h4 style={{ color: '#2e7d32', margin: 0 }}>🧑‍💼 Customers ({customers.length})</h4>
                <button onClick={() => navigate('/admin?tab=Customers')} style={{
                  fontSize: 12, color: '#2e7d32', background: 'none',
                  border: '1px solid #2e7d32', borderRadius: 6, padding: '2px 10px', cursor: 'pointer',
                }}>View All →</button>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {customers.slice(0, 8).map(u => (
                  <div key={u.id} style={{
                    background: '#e8f5e9', borderRadius: 8, padding: '8px 14px', fontSize: 13,
                    border: '1px solid #c8e6c9',
                  }}>
                    <strong>{u.firstName} {u.lastName}</strong>
                    {u.bookingCount > 0 && (
                      <span style={{ marginLeft: 8, color: '#2e7d32', fontWeight: 700, fontSize: 12 }}>
                        {u.bookingCount} booking{u.bookingCount > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                ))}
                {customers.length === 0 && <span style={{ color: '#aaa', fontSize: 13 }}>No customers yet</span>}
                {customers.length > 8 && (
                  <div style={{ alignSelf: 'center', color: '#888', fontSize: 12 }}>
                    +{customers.length - 8} more
                  </div>
                )}
              </div>
            </section>

            {/* Recent sold / confirmed plots */}
            <section>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <h4 style={{ color: '#1b5e20', margin: 0 }}>🏠 Recent Sold / Confirmed Plots</h4>
                <button onClick={() => navigate('/admin?tab=Sold+Plots')} style={{
                  fontSize: 12, color: '#1b5e20', background: 'none',
                  border: '1px solid #1b5e20', borderRadius: 6, padding: '2px 10px', cursor: 'pointer',
                }}>View All →</button>
              </div>
              {soldPlots.filter(b => b.status === 'CONFIRMED' || b.status === 'SOLD').length === 0
                ? <p style={{ color: '#aaa', fontSize: 13 }}>No confirmed bookings yet.</p>
                : (
                  <table style={{ ...tableStyle, fontSize: 13 }}>
                    <thead>
                      <tr style={{ background: '#f1f8e9' }}>
                        {['Ref #', 'Customer', 'Plot', 'Project', 'Amount', 'Status', 'Date'].map(h =>
                          <th key={h} style={thStyle}>{h}</th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {bookings
                        .filter(b => b.status === 'CONFIRMED' || b.status === 'SOLD')
                        .slice(0, 6)
                        .map(b => (
                          <tr key={b.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                            <td style={{ ...tdStyle, fontFamily: 'monospace', fontSize: 11 }}>{b.referenceNumber || b.id}</td>
                            <td style={tdStyle}>{b.customerName}</td>
                            <td style={{ ...tdStyle, fontWeight: 700 }}>{b.plotNumber}</td>
                            <td style={tdStyle}>{b.projectName} <span style={{ color: '#888', fontSize: 11 }}>({b.city})</span></td>
                            <td style={{ ...tdStyle, fontWeight: 700, color: '#1b5e20' }}>₹{b.totalAmount?.toLocaleString('en-IN')}</td>
                            <td style={tdStyle}><Badge label={b.status} /></td>
                            <td style={tdStyle}>{b.createdAt ? new Date(b.createdAt).toLocaleDateString('en-IN') : '—'}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                )}
            </section>
          </div>
        )}

        {tab === 'Builders'   && <BuildersTable  users={users} projects={projects} onDelete={setDeleteTarget} onWarn={setWarnTarget} />}
        {tab === 'Customers'  && <CustomersTable users={users} bookings={bookings} onDelete={setDeleteTarget} onWarn={setWarnTarget} />}
        {tab === 'Projects'   && <ProjectsTable  projects={projects} />}
        {tab === 'Sold Plots' && <SoldPlotsTable bookings={bookings} />}
        {tab === 'Revenue'    && <RevenueAnalytics bookings={bookings} projects={projects} />}
      </div>
    </div>
  );
}