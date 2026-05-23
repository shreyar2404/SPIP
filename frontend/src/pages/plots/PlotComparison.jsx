// src/pages/plots/PlotComparison.jsx
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { plotService } from '../../services/plotService';
import { toast } from 'react-toastify';

export default function PlotComparison() {
  const location = useLocation();
  const navigate  = useNavigate();
  const initialIds = location.state?.plotIds || [];

  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [inputIds, setInputIds] = useState(initialIds.join(','));

  const compare = async (ids) => {
    if (!ids || ids.length < 2) { toast.error('Select at least 2 plots'); return; }
    setLoading(true);
    try {
      const res = await plotService.compare(ids);
      setResult(res.data.data);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => {
    if (initialIds.length >= 2) compare(initialIds);
  }, []);

  const handleManual = () => {
    const ids = inputIds.split(',').map(s => parseInt(s.trim())).filter(Boolean);
    compare(ids);
  };

  const fields = [
    ['Plot Number', p => `P-${p.plotNumber}`],
    ['Project',     p => p.projectName],
    ['Location',    p => p.location],
    ['Area (sqft)', p => p.areaSqft?.toLocaleString()],
    ['Dimensions',  p => `${p.lengthFt}×${p.breadthFt} ft`],
    ['Facing',      p => p.facingDirection?.replace('_',' ')],
    ['Corner Plot', p => p.cornerPlot ? '✅ Yes' : 'No'],
    ['Road Facing', p => p.roadFacing ? '✅ Yes' : 'No'],
    ['Price/sqft',  p => `₹${p.pricePerSqft?.toLocaleString()}`],
    ['Total Price', p => `₹${p.totalPrice?.toLocaleString()}`],
    ['Status',      p => p.status],
  ];

  return (
    <div className="container page">
      <h1 className="page-title">⚖️ Plot Comparison</h1>

      {/* Manual input */}
      <div className="card" style={{ marginBottom: 24 }}>
        <p style={{ fontSize: 14, color: '#555', marginBottom: 10 }}>
          Enter Plot IDs separated by commas (2–5 plots):
        </p>
        <div style={{ display: 'flex', gap: 10 }}>
          <input className="form-control" value={inputIds}
            onChange={e => setInputIds(e.target.value)}
            placeholder="e.g. 1, 2, 3" style={{ flex: 1 }} />
          <button className="btn btn-primary" onClick={handleManual} disabled={loading}>
            {loading ? 'Comparing…' : 'Compare'}
          </button>
        </div>
      </div>

      {result && (
        <>
          {/* Summary Banner */}
          <div style={{ background: '#e8eaf6', borderRadius: 10, padding: 16, marginBottom: 20 }}>
            <p style={{ color: '#1a237e', fontWeight: 600 }}>📊 {result.comparisonSummary}</p>
          </div>

          {/* Comparison Table */}
          <div className="card" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr style={{ background: '#1a237e', color: '#fff' }}>
                  <th style={th}>Feature</th>
                  {result.plots.map(p => (
                    <th key={p.id} style={th}>
                      Plot {p.plotNumber}
                      {result.bestValuePlot?.id === p.id && (
                        <span style={{ background: '#ff6f00', borderRadius: 4, padding: '2px 6px', fontSize: 10, marginLeft: 6 }}>
                          BEST VALUE
                        </span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {fields.map(([label, getter], i) => (
                  <tr key={label} style={{ background: i % 2 === 0 ? '#f9f9f9' : '#fff' }}>
                    <td style={{ ...td, fontWeight: 600, color: '#555' }}>{label}</td>
                    {result.plots.map(p => (
                      <td key={p.id} style={{
                        ...td,
                        fontWeight: label === 'Total Price' ? 700 : 400,
                        color: label === 'Total Price' ? '#1a237e' : '#212121',
                        background: result.bestValuePlot?.id === p.id ? '#f3f8ff' : 'transparent',
                      }}>
                        {getter(p) || '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Book buttons */}
          <div style={{ display: 'flex', gap: 12, marginTop: 20, flexWrap: 'wrap' }}>
            {result.plots.filter(p => p.status === 'AVAILABLE').map(p => (
              <button key={p.id} className="btn btn-primary"
                onClick={() => navigate(`/book/${p.id}`)}>
                Book Plot {p.plotNumber}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

const th = { padding: '12px 16px', textAlign: 'left', fontWeight: 600, fontSize: 13 };
const td = { padding: '10px 16px', borderBottom: '1px solid #f0f0f0' };
