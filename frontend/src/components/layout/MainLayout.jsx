// src/components/layout/MainLayout.jsx
import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../common/Navbar';

export default function MainLayout() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <footer style={footerStyle}>
        <p>© 2024 Smart Plot Investment Platform (SPIP). All rights reserved.</p>
      </footer>
    </div>
  );
}

const footerStyle = {
  background: '#1a237e', color: '#c5cae9',
  textAlign: 'center', padding: '16px',
  fontSize: 13, marginTop: 'auto',
};
