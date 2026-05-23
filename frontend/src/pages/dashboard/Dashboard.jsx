// src/pages/dashboard/Dashboard.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { plotService } from '../../services/plotService';
import { bookingService } from '../../services/bookingService';

export default function Dashboard() {
  const { user, isBuilder, isAdmin } = useAuth();
  const [projects, setProjects] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projRes, bookRes] = await Promise.all([
          plotService.getAllProjects(),
          bookingService.getMyBookings(),
        ]);
        setProjects(projRes.data.data || []);
        setBookings(bookRes.data.data || []);
      } catch {} finally { setLoading(false); }
    };
    fetchData();
  }, []);

  if (loading) return <div className="spinner" />;

  const confirmed = bookings.filter(b => b.status === 'CONFIRMED').length;
  const pending   = bookings.filter(b => b.status === 'PENDING').length;

  return (
    <div className="container page">
      {/* Welcome Banner */}
      <div style={banner}>
        <div>
          <h2 style={{ fontSize: 24, marginBottom: 4 }}>
            Welcome back, {user?.firstName}! 👋
          </h2>
          <p style={{ opacity: 0.85, fontSize: 14 }}>
            {isAdmin ? 'Admin Dashboard' : isBuilder ? 'Builder Dashboard' : 'Your Investment Dashboard'}
          </p>
        </div>
        <Link to="/plots" className="btn btn-accent">Browse Plots →</Link>
      </div>

      {/* Stats Row */}
      <div className="grid-4" style={{ marginBottom: 32 }}>
        {[
          { label: 'Active Projects', value: projects.length, icon: '🏘️', color: '#1a237e' },
          { label: 'My Bookings',     value: bookings.length, icon: '📋', color: '#2e7d32' },
          { label: 'Confirmed',        value: confirmed,       icon: '✅', color: '#1565c0' },
          { label: 'Pending Payment',  value: pending,         icon: '⏳', color: '#e65100' },
        ].map((s, i) => (
          <div key={i} className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 32 }}>{s.icon}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: s.color, margin: '8px 0' }}>{s.value}</div>
            <div style={{ fontSize: 13, color: '#616161' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="card" style={{ marginBottom: 28 }}>
        <h3 style={{ marginBottom: 16, color: '#1a237e' }}>Quick Actions</h3>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link to="/plots" className="btn btn-primary">🔍 Browse Plots</Link>
          <Link to="/compare" className="btn btn-outline">⚖️ Compare Plots</Link>
          <Link to="/analytics" className="btn btn-outline">📊 Analytics & ROI</Link>
          {(isBuilder || isAdmin) && (
            <Link to="/builder" className="btn btn-accent">🏗️ Manage Projects</Link>
          )}
        </div>
      </div>

      <div className="grid-2">
        {/* Recent Projects */}
        <div className="card">
          <h3 style={{ marginBottom: 16, color: '#1a237e' }}>Latest Projects</h3>
          {projects.slice(0, 5).length === 0 ? (
            <p style={{ color: '#999', fontSize: 14 }}>No active projects yet.</p>
          ) : (
            projects.slice(0, 5).map(p => (
              <div key={p.id} style={listItem}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{p.projectName}</div>
                  <div style={{ color: '#888', fontSize: 12 }}>{p.city}, {p.state}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#1a237e' }}>
                    ₹{p.pricePerSqft?.toLocaleString()}/sqft
                  </div>
                  <div style={{ fontSize: 11, color: '#aaa' }}>{p.availablePlots} available</div>
                </div>
              </div>
            ))
          )}
          <Link to="/plots" style={{ fontSize: 13, marginTop: 12, display: 'block' }}>
            View all projects →
          </Link>
        </div>

        {/* Recent Bookings */}
        <div className="card">
          <h3 style={{ marginBottom: 16, color: '#1a237e' }}>My Bookings</h3>
          {bookings.slice(0, 5).length === 0 ? (
            <p style={{ color: '#999', fontSize: 14 }}>No bookings yet. Start investing!</p>
          ) : (
            bookings.slice(0, 5).map(b => (
              <div key={b.id} style={listItem}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>Plot {b.plotNumber}</div>
                  <div style={{ color: '#888', fontSize: 12 }}>Ref: {b.referenceNumber}</div>
                </div>
                <span className={`badge badge-${b.status.toLowerCase()}`}>{b.status}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

const banner   = { background: 'linear-gradient(135deg,#1a237e,#3949ab)', color: '#fff', borderRadius: 12, padding: '28px 32px', marginBottom: 28, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 };
const listItem = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f0f0f0' };
