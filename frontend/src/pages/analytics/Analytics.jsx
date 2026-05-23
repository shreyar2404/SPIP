// src/pages/analytics/Analytics.jsx
import React, { useState } from 'react';
import { analyticsService } from '../../services/analyticsService';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, BarChart, Bar,
} from 'recharts';

export default function Analytics() {
  const [roiForm, setRoiForm] = useState({
    investmentAmount: 2000000, holdingPeriodYears: 5, expectedAppreciationRate: 12,
  });
  const [roiResult, setRoiResult]     = useState(null);
  const [priceCity, setPriceCity]     = useState('');
  const [priceResult, setPriceResult] = useState(null);
  const [loading, setLoading]         = useState({ roi: false, price: false });

  const calcRoi = async () => {
    setLoading(l => ({ ...l, roi: true }));
    try {
      const res = await analyticsService.calculateRoi(roiForm);
      setRoiResult(res.data.data);
    } catch {} finally { setLoading(l => ({ ...l, roi: false })); }
  };

  const fetchPrice = async () => {
    if (!priceCity.trim()) return;
    setLoading(l => ({ ...l, price: true }));
    try {
      const res = await analyticsService.getPriceAnalytics(priceCity);
      setPriceResult(res.data.data);
    } catch {} finally { setLoading(l => ({ ...l, price: false })); }
  };

  const fmt = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

  return (
    <div className="container page">
      <h1 className="page-title">📊 Analytics & ROI Calculator</h1>

      <div className="grid-2" style={{ marginBottom: 28 }}>

        {/* ROI Calculator */}
        <div className="card">
          <h3 style={{ color: '#1a237e', marginBottom: 20 }}>📈 ROI Calculator</h3>

          <div className="form-group">
            <label>Investment Amount (₹)</label>
            <input className="form-control" type="number"
              value={roiForm.investmentAmount}
              onChange={e => setRoiForm({ ...roiForm, investmentAmount: Number(e.target.value) })} />
          </div>
          <div className="form-group">
            <label>Holding Period (Years)</label>
            <input className="form-control" type="number" min={1} max={30}
              value={roiForm.holdingPeriodYears}
              onChange={e => setRoiForm({ ...roiForm, holdingPeriodYears: Number(e.target.value) })} />
          </div>
          <div className="form-group">
            <label>Expected Appreciation Rate (% per year)</label>
            <input className="form-control" type="number" step={0.5}
              value={roiForm.expectedAppreciationRate}
              onChange={e => setRoiForm({ ...roiForm, expectedAppreciationRate: Number(e.target.value) })} />
          </div>
          <button className="btn btn-primary" onClick={calcRoi} disabled={loading.roi}>
            {loading.roi ? 'Calculating…' : 'Calculate ROI'}
          </button>

          {roiResult && (
            <div style={{ marginTop: 20 }}>
              <div className="grid-2" style={{ gap: 10, marginBottom: 16 }}>
                {[
                  ['Invested', fmt(roiResult.investmentAmount)],
                  ['Projected Value', fmt(roiResult.projectedValue)],
                  ['Profit', fmt(roiResult.expectedProfit)],
                  ['ROI %', `${roiResult.roiPercentage?.toFixed(1)}%`],
                ].map(([k, v]) => (
                  <div key={k} style={{ background: '#f0f4ff', padding: 12, borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#888' }}>{k}</div>
                    <div style={{ fontWeight: 700, color: '#1a237e' }}>{v}</div>
                  </div>
                ))}
              </div>

              <div style={{ background: '#e8f5e9', borderRadius: 8, padding: 12, marginBottom: 16 }}>
                <p style={{ fontSize: 13, color: '#2e7d32' }}>💡 {roiResult.recommendation}</p>
              </div>

              {roiResult.yearlyProjections?.length > 0 && (
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={roiResult.yearlyProjections}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="year" label={{ value: 'Year', position: 'insideBottom', offset: -5 }} />
                    <YAxis tickFormatter={v => `₹${(v/100000).toFixed(0)}L`} />
                    <Tooltip formatter={v => fmt(v)} />
                    <Legend />
                    <Line type="monotone" dataKey="projectedValue" stroke="#1a237e" strokeWidth={2} name="Projected Value" dot={false} />
                    <Line type="monotone" dataKey="profit" stroke="#2e7d32" strokeWidth={2} name="Profit" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          )}
        </div>

        {/* Price Analytics */}
        <div className="card">
          <h3 style={{ color: '#1a237e', marginBottom: 20 }}>🏙️ City Price Analytics</h3>

          <div className="form-group">
            <label>City Name</label>
            <input className="form-control" value={priceCity}
              onChange={e => setPriceCity(e.target.value)}
              placeholder="e.g. Bangalore, Hyderabad" />
          </div>
          <button className="btn btn-primary" onClick={fetchPrice} disabled={loading.price}>
            {loading.price ? 'Fetching…' : 'Get Price Data'}
          </button>

          {priceResult && (
            <div style={{ marginTop: 20 }}>
              <div className="grid-2" style={{ gap: 10, marginBottom: 16 }}>
                {[
                  ['Avg Price/sqft', fmt(priceResult.averagePriceInCity)],
                  ['Min Price/sqft', fmt(priceResult.minPriceInCity)],
                  ['Max Price/sqft', fmt(priceResult.maxPriceInCity)],
                  ['YoY Growth', `${priceResult.priceGrowthPercentage}%`],
                ].map(([k, v]) => (
                  <div key={k} style={{ background: '#f0f4ff', padding: 12, borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#888' }}>{k}</div>
                    <div style={{ fontWeight: 700, color: '#1a237e' }}>{v}</div>
                  </div>
                ))}
              </div>

              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={[
                  { name: 'Min', value: Number(priceResult.minPriceInCity) },
                  { name: 'Avg', value: Number(priceResult.averagePriceInCity) },
                  { name: 'Max', value: Number(priceResult.maxPriceInCity) },
                ]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis tickFormatter={v => `₹${v.toLocaleString()}`} />
                  <Tooltip formatter={v => fmt(v)} />
                  <Bar dataKey="value" fill="#1a237e" radius={[4,4,0,0]} name="Price/sqft" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Info Cards */}
      <div className="grid-3">
        {[
          { icon: '📈', title: 'Historical Appreciation', body: 'Indian real estate has averaged 8–12% annual appreciation over the last decade in tier-1 cities.' },
          { icon: '🏦', title: 'Loan Eligibility', body: 'Most banks offer up to 75% LTV on approved projects. Check RERA registration before applying.' },
          { icon: '⚖️', title: 'Legal Due Diligence', body: 'Always verify Katha type, DC conversion, encumbrance certificate, and RERA status before investing.' },
        ].map(card => (
          <div key={card.title} className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 36, marginBottom: 10 }}>{card.icon}</div>
            <h4 style={{ color: '#1a237e', marginBottom: 8 }}>{card.title}</h4>
            <p style={{ fontSize: 13, color: '#616161', lineHeight: 1.6 }}>{card.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
