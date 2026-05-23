// src/pages/plots/PlotListing.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { plotService } from '../../services/plotService';
import { useAuth } from '../../context/AuthContext';

const FACINGS = ['NORTH','SOUTH','EAST','WEST','NORTH_EAST','NORTH_WEST','SOUTH_EAST','SOUTH_WEST'];

export default function PlotListing() {
  const [plots, setPlots]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState([]);
  const [filters, setFilters] = useState({
    minPrice: '', maxPrice: '', minArea: '', maxArea: '',
    facingDirection: '', city: '', status: 'AVAILABLE',
    sortBy: 'created_at', sortOrder: 'DESC', page: 0, size: 12,
  });
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const fetchPlots = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(
        Object.entries(filters).filter(([, v]) => v !== '' && v !== null)
      );
      const res = await plotService.getAll(params);
      setPlots(res.data.data || []);
    } catch (err) {
      console.error('Failed to load plots:', err);
      setPlots([]);
    } finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchPlots(); }, [fetchPlots]);

  const toggleSelect = (id) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : prev.length < 5 ? [...prev, id] : prev
    );
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value, page: 0 });
  };

  return (
    <div className="container page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 className="page-title" style={{ margin: 0 }}>Browse Plots</h1>
        {selected.length >= 2 && (
          <button className="btn btn-accent"
            onClick={() => navigate('/compare', { state: { plotIds: selected } })}>
            ⚖️ Compare {selected.length} Plots
          </button>
        )}
      </div>

      <div style={{ display: 'flex', gap: 24 }}>
        {/* Filter Sidebar */}
        <div style={{ width: 240, flexShrink: 0 }}>
          <div className="card">
            <h3 style={{ marginBottom: 16, fontSize: 15, color: 'var(--primary-light)' }}>🔍 Filters</h3>

            <div className="form-group">
              <label>City</label>
              <input className="form-control" name="city" value={filters.city}
                onChange={handleFilterChange} placeholder="e.g. Bangalore" />
            </div>

            <div className="form-group">
              <label>Min Price (₹)</label>
              <input className="form-control" type="number" name="minPrice"
                value={filters.minPrice} onChange={handleFilterChange} placeholder="500000" />
            </div>

            <div className="form-group">
              <label>Max Price (₹)</label>
              <input className="form-control" type="number" name="maxPrice"
                value={filters.maxPrice} onChange={handleFilterChange} placeholder="10000000" />
            </div>

            <div className="form-group">
              <label>Min Area (sqft)</label>
              <input className="form-control" type="number" name="minArea"
                value={filters.minArea} onChange={handleFilterChange} placeholder="1000" />
            </div>

            <div className="form-group">
              <label>Max Area (sqft)</label>
              <input className="form-control" type="number" name="maxArea"
                value={filters.maxArea} onChange={handleFilterChange} placeholder="5000" />
            </div>

            <div className="form-group">
              <label>Facing Direction</label>
              <select className="form-control" name="facingDirection"
                value={filters.facingDirection} onChange={handleFilterChange}>
                <option value="">Any Direction</option>
                {FACINGS.map(f => <option key={f} value={f}>{f.replace('_', ' ')}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label>Sort By</label>
              <select className="form-control" name="sortBy"
                value={filters.sortBy} onChange={handleFilterChange}>
                <option value="created_at">Newest</option>
                <option value="price">Price</option>
                <option value="area">Area</option>
              </select>
            </div>

            <div className="form-group">
              <label>Order</label>
              <select className="form-control" name="sortOrder"
                value={filters.sortOrder} onChange={handleFilterChange}>
                <option value="ASC">Low to High</option>
                <option value="DESC">High to Low</option>
              </select>
            </div>

            <button className="btn btn-outline" style={{ width: '100%' }}
              onClick={() => setFilters({ minPrice:'',maxPrice:'',minArea:'',maxArea:'',
                facingDirection:'',city:'',status:'AVAILABLE',
                sortBy:'created_at',sortOrder:'DESC',page:0,size:12 })}>
              Reset Filters
            </button>
          </div>
        </div>

        {/* Plot Grid */}
        <div style={{ flex: 1 }}>
          {loading ? (
            <div className="loading-center"><div className="spinner" /></div>
          ) : plots.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 48 }}>
              <p style={{ fontSize: 48 }}>🏜️</p>
              <p style={{ color: 'var(--text-muted)', marginTop: 12 }}>No plots found. Try adjusting filters.</p>
            </div>
          ) : (
            <>
              <p style={{ marginBottom: 16, color: 'var(--text-sec)', fontSize: 14 }}>
                {plots.length} plots found
                {selected.length > 0 && ` · ${selected.length} selected for comparison`}
              </p>
              <div className="grid-3">
                {plots.map(plot => (
                  <PlotCard key={plot.id} plot={plot}
                    isSelected={selected.includes(plot.id)}
                    onToggleSelect={toggleSelect}
                    isAuthenticated={isAuthenticated} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function PlotCard({ plot, isSelected, onToggleSelect, isAuthenticated }) {
  const navigate = useNavigate();

  return (
    <div className="card" style={{
      border: isSelected ? '2px solid var(--primary)' : '2px solid transparent',
      transition: 'all .2s', cursor: 'pointer',
      transform: isSelected ? 'translateY(-2px)' : 'none',
    }}>
      {/* Status Badge */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--primary-light)' }}>Plot {plot.plotNumber}</span>
        <span className={`badge badge-${plot.status?.toLowerCase()}`}>{plot.status}</span>
      </div>

      <div style={{ fontSize: 13, color: 'var(--text-sec)', marginBottom: 4 }}>
        📍 {plot.location || plot.projectName}
      </div>

      {/* FIX: Use CSS variables for colors so fields are visible on dark theme */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, margin: '12px 0' }}>
        {[
          ['📐 Area',   plot.areaSqft ? `${Number(plot.areaSqft).toLocaleString()} sqft` : '—'],
          ['🧭 Facing', plot.facingDirection ? plot.facingDirection.replace(/_/g,' ') : '—'],
          ['📏 Size',   plot.lengthFt && plot.breadthFt ? `${plot.lengthFt}×${plot.breadthFt} ft` : '—'],
          ['🏠 Type',   plot.plotType ? plot.plotType.replace(/_/g,' ') : (plot.cornerPlot ? 'Corner' : 'Regular')],
        ].map(([k, v]) => (
          <div key={k} style={{
            background: 'var(--bg-elevated)',
            padding: '6px 10px',
            borderRadius: 6,
            border: '1px solid var(--border)',
          }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{k}</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{v}</div>
          </div>
        ))}
      </div>

      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, marginTop: 4 }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--accent)' }}>
          ₹{plot.totalPrice ? Number(plot.totalPrice).toLocaleString() : '—'}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          ₹{plot.pricePerSqft ? Number(plot.pricePerSqft).toLocaleString() : '—'}/sqft
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
        <button className="btn btn-outline btn-sm" style={{ flex: 1 }}
          onClick={() => navigate(`/plots/${plot.id}`)}>
          View
        </button>
        {plot.status === 'AVAILABLE' && isAuthenticated && (
          <button className="btn btn-primary btn-sm" style={{ flex: 1 }}
            onClick={() => navigate(`/book/${plot.id}`)}>
            Book
          </button>
        )}
        <button
          className="btn btn-sm"
          style={{
            background: isSelected ? 'var(--primary)' : 'var(--bg-elevated)',
            color: isSelected ? '#fff' : 'var(--text)',
            border: '1px solid var(--border)',
          }}
          onClick={() => onToggleSelect(plot.id)}
          title="Add to compare">
          {isSelected ? '✓' : '+'}
        </button>
      </div>
    </div>
  );
}
