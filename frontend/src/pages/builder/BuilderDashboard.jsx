// src/pages/builder/BuilderDashboard.jsx
// CHANGES:
//  • Advanced AI dark UI
//  • Extended project form: surveyNo, location (GPS + map search), area, pincode,
//    pricePerSqft, totalPlots, description, amenities, builderDetails (name/contact/address),
//    plot image upload
//  • "+" FAB button to add new project
//  • 200+ seed projects are served by backend (see DataInitializer changes)
//  • FIX: After creating a project + uploading images, re-fetch project list so
//    imagePaths is populated and images show on BuilderDashboard and PlotDetail

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { plotService } from '../../services/plotService';
import { useAuth } from '../../context/AuthContext';

const AMENITY_OPTIONS = [
  '24/7 Security', 'Swimming Pool', 'Clubhouse', 'Gymnasium',
  'Children Play Area', 'Jogging Track', 'Landscaped Garden',
  'Power Backup', 'Water Supply', 'Underground Drainage',
  'Sewage Treatment Plant', 'Rainwater Harvesting', 'Solar Lighting',
  'Gated Community', 'CCTV Surveillance', 'Fire Safety',
  'Community Hall', 'Indoor Games', 'Amphitheater',
  'Cricket Ground', 'Basketball Court', 'Tennis Court',
];

export default function BuilderDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects]               = useState([]);
  const [loading, setLoading]                 = useState(true);
  const [showForm, setShowForm]               = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [plots, setPlots]                     = useState([]);
  const [creating, setCreating]               = useState(false);
  const [uploading, setUploading]             = useState(false);
  const [layoutFile, setLayoutFile]           = useState(null);
  const [plotImages, setPlotImages]           = useState([]);
  const [plotCount, setPlotCount]             = useState(20);
  const [locLoading, setLocLoading]           = useState(false);

  const [form, setForm] = useState({
    projectName: '', surveyNo: '', description: '', location: '',
    city: '', area: '', state: '', pincode: '',
    pricePerSqft: '', totalPlots: '', reraNumber: '',
    amenities: [],
    latitude: '', longitude: '',
    builderName: '', builderContact: '', builderOfficeAddress: '',
  });

  // ── Load projects ──────────────────────────────────────────────────────────
  const loadProjects = useCallback(async () => {
    try {
      const r = await plotService.getMyProjects();
      setProjects(r.data.data || []);
    } catch { /* silent */ }
  }, []);

  useEffect(() => {
    loadProjects().finally(() => setLoading(false));
  }, [loadProjects]);

  const loadPlots = async (projectId) => {
    const r = await plotService.getByProject(projectId);
    setPlots(r.data.data || []);
    setSelectedProject(projectId);
  };

  const handleField = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const toggleAmenity = (a) => {
    setForm(f => ({
      ...f,
      amenities: f.amenities.includes(a)
        ? f.amenities.filter(x => x !== a)
        : [...f.amenities, a],
    }));
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) { toast.error('Geolocation not supported'); return; }
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        handleField('latitude', latitude);
        handleField('longitude', longitude);
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const data = await res.json();
          const addr = data.address || {};
          handleField('location',
            [addr.road, addr.suburb, addr.neighbourhood].filter(Boolean).join(', ') || data.display_name || '');
          handleField('city',   addr.city || addr.town || addr.village || '');
          handleField('area',   addr.suburb || addr.neighbourhood || '');
          handleField('state',  addr.state || '');
          handleField('pincode', addr.postcode || '');
          toast.success('Location fetched!');
        } catch {
          toast.info('Location set (reverse geocode failed)');
        }
        setLocLoading(false);
      },
      () => { toast.error('Unable to get location'); setLocLoading(false); }
    );
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const payload = {
        ...form,
        amenities: form.amenities.join(', '),
        pricePerSqft: form.pricePerSqft ? Number(form.pricePerSqft) : undefined,
        totalPlots:   form.totalPlots   ? Number(form.totalPlots)   : undefined,
        latitude:     form.latitude     ? Number(form.latitude)     : undefined,
        longitude:    form.longitude    ? Number(form.longitude)    : undefined,
      };
      const res = await plotService.createProject(payload);
      const newProject = res.data?.data;
      if (!newProject) throw new Error('No project data returned from server');

      // Upload plot images if any
      if (plotImages.length > 0 && newProject?.id) {
        const fd = new FormData();
        plotImages.forEach(img => fd.append('images', img));
        await plotService.uploadPlotImages?.(newProject.id, fd).catch(err => {
          console.warn('Image upload failed (project created ok):', err);
          toast.warn('Project created, but image upload failed.');
        });
      }

      // FIX: Re-fetch the full project list so imagePaths is populated from the server.
      // Previously the new project was inserted locally from the create response which
      // never included imagePaths, so images would never appear until a page reload.
      await loadProjects();

      setShowForm(false);
      resetForm();
      toast.success('Project created successfully!');
    } catch (err) {
      const msg = err?.response?.data?.error || err?.message || 'Failed to create project';
      toast.error(msg);
      console.error('Project creation error:', err);
    } finally { setCreating(false); }
  };

  const resetForm = () => {
    setForm({
      projectName:'', surveyNo:'', description:'', location:'',
      city:'', area:'', state:'', pincode:'',
      pricePerSqft:'', totalPlots:'', reraNumber:'',
      amenities:[], latitude:'', longitude:'',
      builderName:'', builderContact:'', builderOfficeAddress:'',
    });
    setPlotImages([]);
  };

  const handleLayoutUpload = async () => {
    if (!layoutFile || !selectedProject) { toast.error('Select a file and project'); return; }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', layoutFile);
      fd.append('plotCount', plotCount);
      await plotService.uploadLayout(selectedProject, fd);
      toast.success(`${plotCount} plots auto-generated!`);
      loadPlots(selectedProject);
    } catch {} finally { setUploading(false); }
  };

  if (loading) return <div className="spinner" />;

  return (
    <div className="container page">
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:28 }}>
        <div>
          <h1 className="page-title" style={{ marginBottom: 4 }}>Builder Dashboard</h1>
          <p style={{ color:'var(--text-sec)', fontSize:14 }}>Manage your real estate projects</p>
        </div>
        <button
          className="btn btn-primary"
          style={{ display:'flex', alignItems:'center', gap:8, fontSize:15, padding:'11px 22px' }}
          onClick={() => { setShowForm(!showForm); if(showForm) resetForm(); }}
        >
          <span style={{ fontSize:20, lineHeight:1 }}>{showForm ? '✕' : '+'}</span>
          {showForm ? 'Cancel' : 'New Project'}
        </button>
      </div>

      {/* === CREATE PROJECT FORM === */}
      {showForm && (
        <div className="card" style={{ marginBottom:28 }}>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:24 }}>
            <div style={sectionDot} />
            <h3 style={{ color:'var(--text)', fontFamily:"'Space Grotesk',sans-serif", fontSize:18 }}>
              Create New Project
            </h3>
          </div>

          <form onSubmit={handleCreate}>
            {/* ── Section 1: Basic Info ── */}
            <SectionLabel label="Project Information" />
            <div className="grid-2" style={{ marginBottom:4 }}>
              <div className="form-group">
                <label>Project Name *</label>
                <input className="form-control" value={form.projectName} required
                  placeholder="e.g. Green Valley Plots"
                  onChange={e => handleField('projectName', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Survey / Plot No.</label>
                <input className="form-control" value={form.surveyNo}
                  placeholder="e.g. Survey No. 123/4"
                  onChange={e => handleField('surveyNo', e.target.value)} />
              </div>
              <div className="form-group">
                <label>RERA Number</label>
                <input className="form-control" value={form.reraNumber}
                  placeholder="e.g. PRM/KA/RERA/1251"
                  onChange={e => handleField('reraNumber', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Total Plots Available *</label>
                <input className="form-control" type="number" min="1" value={form.totalPlots} required
                  placeholder="e.g. 200"
                  onChange={e => handleField('totalPlots', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Price per Sq.ft (₹) *</label>
                <input className="form-control" type="number" min="1" value={form.pricePerSqft} required
                  placeholder="e.g. 4500"
                  onChange={e => handleField('pricePerSqft', e.target.value)} />
              </div>
            </div>

            {/* ── Section 2: Location ── */}
            <SectionLabel label="Location Details" />
            <div style={{ marginBottom:12 }}>
              <button type="button"
                className="btn btn-outline btn-sm"
                style={{ marginBottom:14, display:'flex', alignItems:'center', gap:7 }}
                onClick={getCurrentLocation}
                disabled={locLoading}
              >
                {locLoading
                  ? <><span className="spinner" style={{width:14,height:14,margin:0,borderWidth:2}} /> Detecting…</>
                  : <><span>📍</span> Use Current Location</>}
              </button>
              {form.latitude && form.longitude && (
                <div style={{ marginBottom:14 }}>
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${form.latitude}&mlon=${form.longitude}#map=16/${form.latitude}/${form.longitude}`}
                    target="_blank" rel="noreferrer"
                    style={{ fontSize:13, color:'var(--accent)', display:'flex', alignItems:'center', gap:5 }}
                  >
                    🗺️ View on Map ({Number(form.latitude).toFixed(5)}, {Number(form.longitude).toFixed(5)})
                  </a>
                </div>
              )}
            </div>
            <div className="grid-2" style={{ marginBottom:4 }}>
              <div className="form-group" style={{ gridColumn:'1/-1' }}>
                <label>Full Address / Location *</label>
                <input className="form-control" value={form.location} required
                  placeholder="Street, Landmark, Area"
                  onChange={e => handleField('location', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Area / Locality</label>
                <input className="form-control" value={form.area}
                  placeholder="e.g. Whitefield"
                  onChange={e => handleField('area', e.target.value)} />
              </div>
              <div className="form-group">
                <label>City *</label>
                <input className="form-control" value={form.city} required
                  placeholder="e.g. Bengaluru"
                  onChange={e => handleField('city', e.target.value)} />
              </div>
              <div className="form-group">
                <label>State *</label>
                <input className="form-control" value={form.state} required
                  placeholder="e.g. Karnataka"
                  onChange={e => handleField('state', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Pincode *</label>
                <input className="form-control" value={form.pincode} required
                  maxLength={6} placeholder="e.g. 560066"
                  onChange={e => handleField('pincode', e.target.value)} />
              </div>
            </div>

            {/* ── Section 3: Description ── */}
            <SectionLabel label="Description" />
            <div className="form-group" style={{ marginBottom:20 }}>
              <label>Project Description</label>
              <textarea className="form-control" rows={4} value={form.description}
                placeholder="Describe the project, its unique features, connectivity, investment highlights…"
                onChange={e => handleField('description', e.target.value)} />
            </div>

            {/* ── Section 4: Amenities ── */}
            <SectionLabel label="Amenities" />
            <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginBottom:24 }}>
              {AMENITY_OPTIONS.map(a => (
                <button key={a} type="button"
                  onClick={() => toggleAmenity(a)}
                  style={{
                    padding:'6px 14px', borderRadius:8,
                    fontSize:12, fontWeight:600, cursor:'pointer',
                    background: form.amenities.includes(a)
                      ? 'rgba(99,102,241,0.2)' : 'var(--bg-elevated)',
                    border: form.amenities.includes(a)
                      ? '1.5px solid var(--primary)' : '1.5px solid var(--border)',
                    color: form.amenities.includes(a) ? 'var(--primary-light)' : 'var(--text-sec)',
                    transition: 'all .15s',
                  }}
                >
                  {form.amenities.includes(a) ? '✓ ' : ''}{a}
                </button>
              ))}
            </div>

            {/* ── Section 5: Builder Details ── */}
            <SectionLabel label="Builder / Developer Details" />
            <div className="grid-2" style={{ marginBottom:4 }}>
              <div className="form-group">
                <label>Builder / Developer Name</label>
                <input className="form-control" value={form.builderName}
                  placeholder="Company or individual name"
                  onChange={e => handleField('builderName', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Contact Number</label>
                <input className="form-control" value={form.builderContact}
                  placeholder="+91 98765 43210"
                  onChange={e => handleField('builderContact', e.target.value)} />
              </div>
              <div className="form-group" style={{ gridColumn:'1/-1' }}>
                <label>Office Address</label>
                <textarea className="form-control" rows={2} value={form.builderOfficeAddress}
                  placeholder="Full office address"
                  onChange={e => handleField('builderOfficeAddress', e.target.value)} />
              </div>
            </div>

            {/* ── Section 6: Plot Images ── */}
            <SectionLabel label="Plot / Project Images" />
            <div className="upload-zone" style={{ marginBottom:24 }}
              onClick={() => document.getElementById('plotImageInput').click()}
            >
              <div style={{ fontSize:32, marginBottom:8 }}>🖼️</div>
              <p style={{ color:'var(--text-sec)', fontSize:14 }}>
                Click to upload plot/project photos
              </p>
              <p style={{ color:'var(--text-muted)', fontSize:12 }}>
                PNG, JPG, WEBP — multiple files allowed
              </p>
              <input
                id="plotImageInput"
                type="file"
                accept="image/*"
                multiple
                style={{ display:'none' }}
                onChange={e => setPlotImages(Array.from(e.target.files))}
              />
            </div>
            {plotImages.length > 0 && (
              <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:20 }}>
                {plotImages.map((img, i) => (
                  <div key={i} style={{ background:'var(--bg-elevated)', borderRadius:8,
                    padding:'6px 12px', fontSize:12, color:'var(--text-sec)',
                    display:'flex', alignItems:'center', gap:6 }}>
                    🖼️ {img.name}
                    <button type="button"
                      style={{ background:'none', border:'none', cursor:'pointer', color:'var(--danger)', fontSize:14 }}
                      onClick={() => setPlotImages(p => p.filter((_, j) => j !== i))}
                    >×</button>
                  </div>
                ))}
              </div>
            )}

            <button className="btn btn-primary" type="submit" disabled={creating}
              style={{ minWidth:160, fontSize:15 }}>
              {creating
                ? <><span className="spinner" style={{width:16,height:16,margin:0,borderWidth:2}} /> Creating…</>
                : '🚀 Create Project'}
            </button>
          </form>
        </div>
      )}

      {/* === PROJECTS LIST + DETAIL === */}
      <div className="grid-2">
        {/* Left: Project List */}
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:16 }}>
            <h3 style={{ color:'var(--text)', fontFamily:"'Space Grotesk',sans-serif" }}>
              My Projects
            </h3>
            <span className="badge badge-available">{projects.length}</span>
          </div>

          {projects.length === 0 ? (
            <div className="card" style={{ textAlign:'center', padding:48 }}>
              <div style={{ fontSize:48, marginBottom:12 }}>🏗️</div>
              <p style={{ color:'var(--text-sec)' }}>No projects yet.</p>
              <p style={{ color:'var(--text-muted)', fontSize:13 }}>Click "+ New Project" to get started.</p>
            </div>
          ) : (
            projects.map(p => (
              <ProjectCard
                key={p.id}
                project={p}
                active={selectedProject === p.id}
                onClick={() => loadPlots(p.id)}
              />
            ))
          )}
        </div>

        {/* Right: Layout Upload + Plots */}
        <div>
          {selectedProject ? (
            <>
              <div className="card" style={{ marginBottom:16 }}>
                <h3 style={{ color:'var(--text)', fontFamily:"'Space Grotesk',sans-serif", marginBottom:16 }}>
                  📄 Upload Layout & Generate Plots
                </h3>
                <div className="form-group">
                  <label>Layout File (Image / PDF)</label>
                  <input type="file" className="form-control" accept="image/*,.pdf"
                    onChange={e => setLayoutFile(e.target.files[0])} />
                </div>
                <div className="form-group">
                  <label>Number of Plots to Generate</label>
                  <input className="form-control" type="number" value={plotCount} min={1} max={500}
                    onChange={e => setPlotCount(Number(e.target.value))} />
                </div>
                <button className="btn btn-primary" onClick={handleLayoutUpload} disabled={uploading}>
                  {uploading
                    ? <><span className="spinner" style={{width:14,height:14,margin:0,borderWidth:2}} /> Processing…</>
                    : '⚡ Upload & Generate Plots'}
                </button>
              </div>

              <div className="card">
                <h3 style={{ color:'var(--text)', marginBottom:12 }}>
                  Plots ({plots.length})
                </h3>
                <div style={{ maxHeight:320, overflowY:'auto' }}>
                  {plots.length === 0 ? (
                    <p style={{ color:'var(--text-muted)', fontSize:14, padding:'20px 0' }}>
                      No plots yet. Upload a layout to generate.
                    </p>
                  ) : (
                    <table className="ai-table">
                      <thead>
                        <tr>
                          <th>Plot#</th><th>Area (sqft)</th><th>Price</th><th>Status</th><th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {plots.map(p => (
                          <tr key={p.id}>
                            <td style={{ fontWeight:600 }}>{p.plotNumber}</td>
                            <td>{p.areaSqft}</td>
                            <td>₹{p.totalPrice?.toLocaleString()}</td>
                            <td><span className={`badge badge-${p.status?.toLowerCase()}`}>{p.status}</span></td>
                            <td style={{ display:'flex', gap:6 }}>
                              <button className="btn btn-outline btn-sm"
                                onClick={() => navigate(`/plots/${p.id}`)}>
                                View
                              </button>
                              {p.status === 'AVAILABLE' && (
                                <button className="btn btn-primary btn-sm"
                                  onClick={() => navigate(`/book/${p.id}`)}>
                                  Book
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="card" style={{ textAlign:'center', padding:60 }}>
              <div style={{ fontSize:48, marginBottom:12, opacity:.5 }}>👈</div>
              <p style={{ color:'var(--text-muted)' }}>Select a project to manage plots</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SectionLabel({ label }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:10, margin:'8px 0 14px' }}>
      <div style={{ height:2, width:20, background:'var(--grad-primary)', borderRadius:99 }} />
      <span style={{ fontSize:11, fontWeight:700, color:'var(--primary-light)',
        textTransform:'uppercase', letterSpacing:'0.08em' }}>{label}</span>
      <div style={{ flex:1, height:1, background:'var(--border)' }} />
    </div>
  );
}

function ProjectCard({ project: p, active, onClick }) {
  // FIX: Show uploaded project images inside the project card
  const images = p.imagePaths
    ? p.imagePaths.split(',').filter(Boolean)
    : [];

  return (
    <div
      className="card"
      style={{
        marginBottom:10, cursor:'pointer',
        border: active ? '1.5px solid var(--primary)' : '1px solid var(--border)',
        boxShadow: active ? 'var(--shadow-glow)' : undefined,
        transition:'all .2s',
      }}
      onClick={onClick}
    >
      {/* Project image strip — only shown when builder has uploaded images */}
      {images.length > 0 && (
        <div style={{ display:'flex', gap:6, marginBottom:10, overflowX:'auto' }}>
          {images.slice(0, 4).map((path, i) => (
            <img
              key={i}
              src={`/api/uploads/${path.trim()}`}
              alt={`Project photo ${i + 1}`}
              style={{
                width: 72, height: 52, objectFit:'cover',
                borderRadius:6, flexShrink:0,
                border:'1px solid var(--border)',
              }}
              onError={e => { e.target.style.display = 'none'; }}
            />
          ))}
          {images.length > 4 && (
            <div style={{
              width:72, height:52, borderRadius:6, flexShrink:0,
              background:'var(--bg-elevated)', border:'1px solid var(--border)',
              display:'flex', alignItems:'center', justifyContent:'center',
              fontSize:12, color:'var(--text-muted)', fontWeight:600,
            }}>
              +{images.length - 4}
            </div>
          )}
        </div>
      )}

      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <div>
          <div style={{ fontWeight:700, color:'var(--text)', marginBottom:3 }}>{p.projectName}</div>
          <div style={{ fontSize:12, color:'var(--text-muted)' }}>
            📍 {p.city}, {p.state}
          </div>
        </div>
        <div style={{ textAlign:'right' }}>
          <div style={{ fontSize:13, fontWeight:700, color:'var(--primary-light)' }}>
            {p.availablePlots}/{p.totalPlots} plots
          </div>
          <span className={`badge badge-${p.status === 'ACTIVE' ? 'available' : 'sold'}`}>
            {p.status}
          </span>
        </div>
      </div>
      {p.pricePerSqft && (
        <div style={{ marginTop:8, fontSize:12, color:'var(--text-sec)' }}>
          ₹{Number(p.pricePerSqft).toLocaleString()}/sqft
        </div>
      )}
    </div>
  );
}

const sectionDot = {
  width:10, height:10, borderRadius:'50%',
  background:'var(--grad-primary)',
  boxShadow:'0 0 8px var(--primary-glow)',
};