// src/components/common/Navbar.jsx
// CHANGE: Advanced AI dark-theme navbar with profile avatar dropdown
import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { isAuthenticated, user, logout, isBuilder, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen]   = useState(false);
  const dropRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    navigate('/login');
  };

  // Admin gets their own set of nav links — dashboard sections only
  const adminLinks = [
    { to: '/admin',                label: 'Dashboard',  icon: '🛡️' },
    { to: '/admin?tab=Builders',   label: 'Builders',   icon: '🏗️' },
    { to: '/admin?tab=Customers',  label: 'Customers',  icon: '🧑‍💼' },
    { to: '/admin?tab=Projects',   label: 'Projects',   icon: '🏘️' },
    { to: '/admin?tab=Sold+Plots', label: 'Sold Plots', icon: '🏠' },
    { to: '/admin?tab=Revenue',    label: 'Revenue',    icon: '💰' },
  ];

  const regularLinks = [
    { to: '/plots',     label: 'Browse Plots', icon: '🗺️' },
    { to: '/compare',   label: 'Compare',      icon: '⚖️' },
    { to: '/analytics', label: 'Analytics',    icon: '📊' },
    ...(isBuilder
      ? [
          { to: '/builder',          label: 'Builder',  icon: '🏗️' },
          { to: '/builder/bookings', label: 'Bookings', icon: '📋' },
        ]
      : []),
    ...(isAuthenticated && !isBuilder
      ? [{ to: '/my-bookings', label: 'My Bookings', icon: '🏠' }]
      : []),
  ];

  const navLinks = isAdmin ? adminLinks : regularLinks;

  const initials = user
    ? (user.firstName?.[0] ?? '') + (user.lastName?.[0] ?? '')
    : '?';

  return (
    <nav style={styles.nav}>
      {/* Glow line at top */}
      <div style={styles.topGlow} />

      <div style={styles.inner}>
        {/* Brand */}
        <Link to="/" style={styles.brand}>
          <span style={styles.brandIcon}>⬡</span>
          <span style={styles.brandText}>SPIP</span>
          <span style={styles.brandBadge}>AI</span>
        </Link>

        {/* Desktop Nav Links */}
        <div style={styles.links}>
          {navLinks.map(({ to, label, icon }) => (
            <Link
              key={to}
              to={to}
              style={{
                ...styles.link,
                ...(
                  (to === '/admin' && !to.includes('?') && location.pathname === '/admin' && !location.search) ||
                  (to.includes('?tab=') && location.pathname === '/admin' && location.search === '?' + to.split('?')[1]) ||
                  (!to.includes('?') && to !== '/admin' && location.pathname.startsWith(to))
                    ? styles.linkActive : {}
                ),
              }}
            >
              <span style={{ opacity: .75 }}>{icon}</span> {label}
            </Link>
          ))}
        </div>

        {/* Right Side */}
        <div style={styles.right}>
          {isAuthenticated ? (
            <div style={{ position: 'relative' }} ref={dropRef}>
              {/* Avatar Button */}
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                style={styles.avatarBtn}
                title="Profile menu"
              >
                <div style={styles.avatar}>{initials.toUpperCase()}</div>
                <div style={styles.avatarInfo}>
                  <span style={styles.avatarName}>{user?.firstName}</span>
                  <span style={styles.avatarRole}>{user?.role}</span>
                </div>
                <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>▾</span>
              </button>

              {/* Dropdown */}
              {profileOpen && (
                <div style={styles.dropdown}>
                  <div style={styles.dropHeader}>
                    <div style={{ ...styles.avatar, width: 42, height: 42, fontSize: 16 }}>
                      {initials.toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--text)', fontSize: 14 }}>
                        {user?.firstName} {user?.lastName}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{user?.email}</div>
                    </div>
                  </div>

                  <div style={styles.dropDivider} />

                  <DropItem icon="✏️" label="Edit Profile"
                    onClick={() => { setProfileOpen(false); navigate('/profile/edit'); }} />
                  <DropItem icon="🔑" label="Change Password"
                    onClick={() => { setProfileOpen(false); navigate('/profile/password'); }} />
                  <DropItem icon="📋" label="My History"
                    onClick={() => { setProfileOpen(false); navigate('/profile/history'); }} />

                  <div style={styles.dropDivider} />

                  <DropItem icon="🚪" label="Logout" danger onClick={handleLogout} />
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 10 }}>
              <Link to="/login"    className="btn btn-outline btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
            </div>
          )}

          {/* Mobile hamburger */}
          <button
            style={styles.hamburger}
            onClick={() => setMobileOpen(!mobileOpen)}
          >☰</button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div style={styles.mobileMenu}>
          {navLinks.map(({ to, label, icon }) => (
            <Link key={to} to={to} style={styles.mobileLink}
              onClick={() => setMobileOpen(false)}>
              {icon} {label}
            </Link>
          ))}
          {isAuthenticated ? (
            <>
              <Link to="/profile/edit" style={styles.mobileLink} onClick={() => setMobileOpen(false)}>
                ✏️ Edit Profile
              </Link>
              <Link to="/profile/history" style={styles.mobileLink} onClick={() => setMobileOpen(false)}>
                📋 History
              </Link>
              <button style={styles.mobileLinkBtn} onClick={handleLogout}>🚪 Logout</button>
            </>
          ) : (
            <>
              <Link to="/login"    style={styles.mobileLink} onClick={() => setMobileOpen(false)}>Login</Link>
              <Link to="/register" style={styles.mobileLink} onClick={() => setMobileOpen(false)}>Register</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}

function DropItem({ icon, label, onClick, danger }) {
  const [hover, setHover] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        width: '100%', padding: '9px 14px',
        background: hover ? 'rgba(99,102,241,0.1)' : 'transparent',
        border: 'none', cursor: 'pointer', borderRadius: 8,
        fontSize: 14, fontFamily: 'Inter, sans-serif',
        color: danger ? 'var(--danger)' : 'var(--text)',
        textAlign: 'left', transition: 'background .15s',
      }}
    >
      <span style={{ fontSize: 16 }}>{icon}</span> {label}
    </button>
  );
}

const styles = {
  nav: {
    background: 'rgba(10,11,20,0.92)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderBottom: '1px solid rgba(99,102,241,0.15)',
    position: 'sticky', top: 0, zIndex: 200,
  },
  topGlow: {
    height: 2,
    background: 'linear-gradient(90deg, transparent, #6366f1, #06b6d4, transparent)',
  },
  inner: {
    maxWidth: 1200, margin: '0 auto', padding: '0 20px',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    height: 64,
  },
  brand: {
    display: 'flex', alignItems: 'center', gap: 8,
    textDecoration: 'none',
  },
  brandIcon: {
    fontSize: 24, color: '#6366f1',
    filter: 'drop-shadow(0 0 8px rgba(99,102,241,0.7))',
  },
  brandText: {
    fontFamily: "'Space Grotesk', sans-serif",
    fontSize: 20, fontWeight: 800,
    background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  brandBadge: {
    fontSize: 10, fontWeight: 700, color: '#0891b2',
    background: 'rgba(6,182,212,0.12)',
    border: '1px solid rgba(6,182,212,0.3)',
    borderRadius: 4, padding: '1px 5px',
    letterSpacing: '0.05em',
  },
  links: {
    display: 'flex', gap: 4,
    '@media (max-width:768px)': { display: 'none' },
  },
  link: {
    display: 'flex', alignItems: 'center', gap: 5,
    color: 'var(--text-sec)',
    fontSize: 14, fontWeight: 500,
    padding: '7px 14px',
    borderRadius: 8,
    transition: 'color .2s, background .2s',
    textDecoration: 'none',
  },
  linkActive: {
    color: 'var(--text)',
    background: 'rgba(99,102,241,0.12)',
  },
  right: { display: 'flex', alignItems: 'center', gap: 12 },
  avatarBtn: {
    display: 'flex', alignItems: 'center', gap: 10,
    background: 'rgba(99,102,241,0.1)',
    border: '1px solid rgba(99,102,241,0.25)',
    borderRadius: 12,
    padding: '6px 12px',
    cursor: 'pointer',
    transition: 'border-color .2s, background .2s',
  },
  avatar: {
    width: 34, height: 34, borderRadius: '50%',
    background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 13, fontWeight: 700, color: '#fff',
    flexShrink: 0,
  },
  avatarInfo: { display: 'flex', flexDirection: 'column', gap: 1, textAlign: 'left' },
  avatarName: { fontSize: 13, fontWeight: 600, color: 'var(--text)', lineHeight: 1 },
  avatarRole: { fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' },
  dropdown: {
    position: 'absolute', top: 'calc(100% + 10px)', right: 0,
    width: 240,
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 14,
    boxShadow: 'var(--shadow), var(--shadow-glow)',
    padding: 8,
    zIndex: 300,
    animation: 'dropIn .15s ease',
  },
  dropHeader: {
    display: 'flex', alignItems: 'center', gap: 12,
    padding: '10px 14px 14px',
  },
  dropDivider: { height: 1, background: 'var(--border)', margin: '4px 0' },
  hamburger: {
    display: 'none',
    background: 'none', border: 'none',
    color: 'var(--text)', fontSize: 20, cursor: 'pointer',
    padding: 4,
    '@media (max-width:768px)': { display: 'block' },
  },
  mobileMenu: {
    display: 'flex', flexDirection: 'column',
    background: 'var(--bg-surface)',
    borderTop: '1px solid var(--border)',
    padding: '12px 20px 16px',
    gap: 4,
  },
  mobileLink: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '10px 14px', borderRadius: 8,
    color: 'var(--text-sec)', fontSize: 14, fontWeight: 500,
    textDecoration: 'none',
    transition: 'color .2s, background .2s',
  },
  mobileLinkBtn: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '10px 14px', borderRadius: 8,
    color: 'var(--danger)', fontSize: 14, fontWeight: 500,
    background: 'none', border: 'none', cursor: 'pointer',
    width: '100%', textAlign: 'left',
  },
};