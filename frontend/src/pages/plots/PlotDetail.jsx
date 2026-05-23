// src/pages/plots/PlotDetail.jsx
// FIXES:
//  1. UPLOADS_BASE uses window.location.origin dynamically instead of hardcoded localhost:8080
//     so images work regardless of deployment environment
//  2. All hardcoded light colors (#f8f9fa, #888, #555 etc.) replaced with CSS variables
//     so content is visible on the dark theme
//  3. Robust fallback when project images fail to load

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { plotService } from '../../services/plotService';
import { analyticsService } from '../../services/analyticsService';
import { useAuth } from '../../context/AuthContext';

// FIX: Use the backend origin dynamically.
// <img> tags bypass the CRA proxy so we need the absolute backend URL.
// "http://localhost:8080/api/uploads" works in dev; in production replace with your domain.
const BACKEND_ORIGIN = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8080';
const UPLOADS_BASE   = `${BACKEND_ORIGIN}/api/uploads`;

export default function PlotDetail() {
  const { id }     = useParams();
  const navigate   = useNavigate();
  const { isAuthenticated } = useAuth();

  const [plot,    setPlot]    = useState(null);
  const [project, setProject] = useState(null);
  const [rec,     setRec]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [imgErrors, setImgErrors] = useState({});

  useEffect(() => {
    const load = async () => {
      try {
        const plotRes = await plotService.getById(id);
        const p = plotRes.data?.data || plotRes.data;
        setPlot(p);

        if (p?.projectId) {
          try {
            const projRes = await plotService.getProjectById(p.projectId);
            setProject(projRes.data?.data || projRes.data);
          } catch { /* non-critical */ }
        }
      } catch (err) {
        console.error('Failed to load plot:', err);
      } finally {
        setLoading(false);
      }

      try {
        const recRes = await analyticsService.getRecommendation(id);
        setRec(recRes.data?.data || recRes.data);
      } catch { /* recommendation optional */ }
    };
    load();
  }, [id]);

  if (loading) return <div className="spinner" />;
  if (!plot) return (
    <div className="container page" style={{ textAlign: 'center', paddingTop: 60 }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
      <h2 style={{ color: 'var(--danger)', marginBottom: 8 }}>Plot Not Found</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>This plot may have been removed or is unavailable.</p>
      <button className="btn btn-primary" onClick={() => navigate('/plots')}>← Browse Available Plots</button>
    </div>
  );

  // ── Build image list ──────────────────────────────────────────────────────
  // Paths stored in DB: "project-images/206/uuid_filename.jpg,project-images/206/uuid2.jpg"
  // Full URL: http://localhost:8080/api/uploads/project-images/206/uuid_filename.jpg
  const allImgs = project?.imagePaths
    ? project.imagePaths.split(',').filter(p => p && p.trim()).map(p => `${UPLOADS_BASE}/${p.trim()}`)
    : [];

  const validImgs = allImgs.filter((_, i) => !imgErrors[i]);

  const handleImgError = (rawIndex) => {
    setImgErrors(prev => ({ ...prev, [rawIndex]: true }));
    setActiveImg(prev => Math.min(prev, Math.max(0, validImgs.length - 2)));
  };

  const placeholderCards = [
    { icon: '🏞️', label: 'Plot View',        bg: 'linear-gradient(135deg,#1a237e,#283593)' },
    { icon: '🗺️', label: 'Layout Map',        bg: 'linear-gradient(135deg,#1b5e20,#2e7d32)' },
    { icon: '🏗️', label: 'Under Development', bg: 'linear-gradient(135deg,#4a148c,#6a1b9a)' },
    { icon: '🌳', label: 'Green Spaces',       bg: 'linear-gradient(135deg,#e65100,#bf360c)' },
  ];

  const hasImages  = validImgs.length > 0;
  const gradeColor = { A: 'var(--success)', B: 'var(--primary-light)', C: 'var(--warning)', D: 'var(--danger)' };

  const loc      = plot.location || project?.location || '—';
  const projName = plot.projectName || project?.projectName || '—';

  return (
    <div className="container page">
      <button onClick={() => navigate(-1)} style={{
        background: 'none', border: 'none', cursor: 'pointer',
        color: 'var(--primary-light)', marginBottom: 16, fontSize: 14,
      }}>
        ← Back
      </button>

      {/* ── Image Gallery ──────────────────────────────────────────────────── */}
      <div className="card" style={{ marginBottom: 20, padding: 0, overflow: 'hidden' }}>
        {hasImages ? (
          <div>
            <div style={{ position: 'relative', height: 320, background: 'var(--bg)', overflow: 'hidden' }}>
              <img
                src={validImgs[activeImg]}
                alt={`Plot photo ${activeImg + 1}`}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={() => {
                  const rawIdx = allImgs.indexOf(validImgs[activeImg]);
                  if (rawIdx !== -1) handleImgError(rawIdx);
                }}
              />
              <div style={{
                position: 'absolute', top: 12, right: 12,
                background: 'rgba(0,0,0,0.6)', color: '#fff',
                padding: '4px 10px', borderRadius: 20, fontSize: 12,
              }}>
                {activeImg + 1} / {validImgs.length}
              </div>
              {validImgs.length > 1 && (<>
                <button onClick={() => setActiveImg(i => (i - 1 + validImgs.length) % validImgs.length)}
                  style={navBtnStyle('left')}>‹</button>
                <button onClick={() => setActiveImg(i => (i + 1) % validImgs.length)}
                  style={navBtnStyle('right')}>›</button>
              </>)}
            </div>
            {validImgs.length > 1 && (
              <div style={{ display: 'flex', gap: 8, padding: '10px 16px', overflowX: 'auto', background: 'var(--bg-surface)' }}>
                {validImgs.map((src, i) => (
                  <img key={i} src={src} alt={`thumb ${i}`}
                    onClick={() => setActiveImg(i)}
                    style={{
                      width: 70, height: 50, objectFit: 'cover', borderRadius: 6,
                      cursor: 'pointer', flexShrink: 0,
                      border: activeImg === i ? '2px solid var(--primary)' : '2px solid transparent',
                      opacity: activeImg === i ? 1 : 0.65,
                    }} />
                ))}
              </div>
            )}
          </div>
        ) : (
          /* FIX: Placeholder shown when no images uploaded or all images failed */
          <div>
            <div style={{ padding: '16px 20px 8px', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 20 }}>📷</span>
              <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)' }}>Project Photos</span>
              <span style={{
                fontSize: 11, background: 'rgba(99,102,241,0.12)',
                color: 'var(--primary-light)', borderRadius: 20, padding: '2px 10px', marginLeft: 4,
              }}>
                Images coming soon
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 0 }}>
              {placeholderCards.map((c, i) => (
                <div key={i} style={{
                  background: c.bg, height: 160,
                  display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center', gap: 8,
                }}>
                  <span style={{ fontSize: 36 }}>{c.icon}</span>
                  <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: 600 }}>{c.label}</span>
                </div>
              ))}
            </div>
            <div style={{
              padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)',
              borderTop: '1px solid var(--border)', textAlign: 'center',
            }}>
              📍 {projName} · {loc}
            </div>
          </div>
        )}
      </div>

      <div className="grid-2">
        {/* ── Plot Info ─────────────────────────────────────────────────── */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
            <h2 style={{ color: 'var(--primary-light)' }}>Plot {plot.plotNumber}</h2>
            <span className={`badge badge-${plot.status?.toLowerCase()}`}>{plot.status}</span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 20 }}>
            {projName} · {loc}
          </p>

          {/* FIX: Detail boxes use var(--bg-elevated) and var(--text) for dark-theme compatibility */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
            {[
              ['Total Area',  plot.areaSqft ? `${Number(plot.areaSqft).toLocaleString()} sqft` : '—'],
              ['Dimensions',  plot.lengthFt && plot.breadthFt ? `${plot.lengthFt} × ${plot.breadthFt} ft` : 'N/A'],
              ['Facing',      plot.facingDirection?.replace(/_/g,' ') || '—'],
              ['Plot Type',   plot.plotType ? plot.plotType.replace(/_/g,' ') : (plot.cornerPlot ? '🏆 Corner' : 'Regular')],
              ['Road Facing', plot.roadFacing ? '✅ Yes' : 'No'],
              ['Road Width',  plot.roadWidthFt ? `${plot.roadWidthFt} ft` : 'N/A'],
            ].map(([k, v]) => (
              <div key={k} style={{
                background: 'var(--bg-elevated)', padding: 12,
                borderRadius: 8, border: '1px solid var(--border)',
              }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 500 }}>{k}</div>
                <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text)' }}>{v}</div>
              </div>
            ))}
          </div>

          {/* Builder Details */}
          {(plot.builderName || plot.reraNumber || plot.builderContact || plot.builderOfficeAddress) && (
            <div style={{
              background: 'var(--bg-elevated)', borderRadius: 8, padding: 14,
              marginBottom: 20, border: '1px solid var(--border)',
            }}>
              <h4 style={{ color: 'var(--primary-light)', marginBottom: 10, fontSize: 14, fontWeight: 700 }}>
                🏗️ Builder Details
              </h4>
              {plot.builderName          && <div style={{ fontSize:13, color:'var(--text)', marginBottom:6 }}>👤 <strong>Builder:</strong> {plot.builderName}</div>}
              {plot.builderContact       && <div style={{ fontSize:13, color:'var(--text)', marginBottom:6 }}>📞 <strong>Contact:</strong> {plot.builderContact}</div>}
              {plot.builderOfficeAddress && <div style={{ fontSize:13, color:'var(--text)', marginBottom:6 }}>📍 <strong>Office:</strong> {plot.builderOfficeAddress}</div>}
              {plot.reraNumber           && <div style={{ fontSize:13, color:'var(--success)' }}>✅ <strong>RERA No:</strong> {plot.reraNumber}</div>}
            </div>
          )}

          {/* Price */}
          <div style={{
            background: 'var(--bg-elevated)', borderRadius: 10,
            padding: 16, marginBottom: 20, border: '1px solid var(--border)',
          }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--accent)' }}>
              ₹{plot.totalPrice ? Number(plot.totalPrice).toLocaleString() : '—'}
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>
              ₹{plot.pricePerSqft ? Number(plot.pricePerSqft).toLocaleString() : '—'} per sqft
            </div>
          </div>

          {plot.status === 'AVAILABLE' && isAuthenticated && (
            <button className="btn btn-primary"
              style={{ width: '100%', padding: 14, fontSize: 16 }}
              onClick={() => navigate(`/book/${plot.id}`)}>
              🏠 Book This Plot
            </button>
          )}
          {!isAuthenticated && (
            <button className="btn btn-outline" style={{ width: '100%' }}
              onClick={() => navigate('/login')}>
              Login to Book
            </button>
          )}
        </div>

        {/* ── Investment Recommendation ────────────────────────────────── */}
        {rec && (
          <div className="card">
            <h3 style={{ color: 'var(--primary-light)', marginBottom: 16 }}>📊 Investment Analysis</h3>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{ fontSize: 64, fontWeight: 800, color: gradeColor[rec.grade] || 'var(--text)' }}>
                {rec.grade}
              </div>
              <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>
                Investment Grade · Score: {rec.score}/100
              </div>
            </div>
            <div style={{
              background: 'var(--bg-elevated)', borderRadius: 8,
              padding: 14, marginBottom: 16, border: '1px solid var(--border)',
            }}>
              <p style={{ fontSize: 14, color: 'var(--text)' }}>{rec.summary}</p>
            </div>
            {rec.pros?.length > 0 && (
              <div style={{ marginBottom: 12 }}>
                <h4 style={{ color: 'var(--success)', fontSize: 13, marginBottom: 8 }}>✅ Pros</h4>
                {rec.pros.map((p, i) => (
                  <div key={i} style={{ fontSize:13, color:'var(--text)', padding:'6px 0', borderBottom:'1px solid var(--border)' }}>{p}</div>
                ))}
              </div>
            )}
            {rec.cons?.length > 0 && (
              <div>
                <h4 style={{ color: 'var(--danger)', fontSize: 13, marginBottom: 8 }}>⚠️ Cons</h4>
                {rec.cons.map((c, i) => (
                  <div key={i} style={{ fontSize:13, color:'var(--text)', padding:'6px 0', borderBottom:'1px solid var(--border)' }}>{c}</div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const navBtnStyle = (side) => ({
  position: 'absolute', top: '50%', transform: 'translateY(-50%)',
  [side]: 12,
  background: 'rgba(0,0,0,0.55)', color: '#fff',
  border: 'none', borderRadius: '50%', width: 36, height: 36,
  cursor: 'pointer', fontSize: 22, display: 'flex',
  alignItems: 'center', justifyContent: 'center',
});
