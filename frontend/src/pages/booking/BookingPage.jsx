// src/pages/booking/BookingPage.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { plotService } from '../../services/plotService';
import { bookingService } from '../../services/bookingService';

const TOKEN_AMOUNT = 800;

const MERCHANT_UPI_ID = 'spip@upi';
const MERCHANT_NAME   = 'SPIP Bookings';
const MERCHANT_CODE   = '7372';

const PAYMENT_METHODS = [
  { id: 'UPI',         label: 'UPI',          icon: '📲', desc: 'Scan & pay via any UPI app' },
  { id: 'CREDIT_CARD', label: 'Credit Card',  icon: '💳', desc: 'Visa / Mastercard / Amex' },
  { id: 'DEBIT_CARD',  label: 'Debit Card',   icon: '🏧', desc: 'All bank debit cards' },
  { id: 'NET_BANKING', label: 'Net Banking',  icon: '🏦', desc: 'Internet banking transfer' },
  { id: 'CASH',        label: 'Cash on Site', icon: '💵', desc: 'Pay at our office in person' },
];

function buildUpiUri(refNumber) {
  const params = new URLSearchParams({
    pa: MERCHANT_UPI_ID, pn: MERCHANT_NAME, mc: MERCHANT_CODE,
    tr: refNumber, tn: `SPIP Booking ${refNumber}`,
    am: TOKEN_AMOUNT.toString(), cu: 'INR',
  });
  return `upi://pay?${params.toString()}`;
}

function UpiQrCode({ upiUri, size = 220 }) {
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (window.QRCode) { setReady(true); return; }
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
    script.onload  = () => setReady(true);
    script.onerror = () => setError(true);
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    if (!ready || !upiUri || !canvasRef.current) return;
    try {
      canvasRef.current.innerHTML = '';
      // eslint-disable-next-line no-new
      new window.QRCode(canvasRef.current, {
        text: upiUri, width: size, height: size,
        colorDark: '#6366f1', colorLight: '#141628',
        correctLevel: window.QRCode.CorrectLevel.M,
      });
    } catch (e) { setError(true); }
  }, [ready, upiUri, size]);

  if (error) return (
    <div style={{ width: size, height: size, display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      border: '2px dashed var(--border)', borderRadius: 12,
      color: 'var(--text-muted)', fontSize: 13 }}>
      <span style={{ fontSize: 28 }}>⚠️</span>
      <span style={{ marginTop: 8, textAlign: 'center' }}>QR unavailable<br/>Use UPI ID below</span>
    </div>
  );

  if (!ready) return (
    <div style={{ width: size, height: size, display: 'flex', alignItems: 'center',
      justifyContent: 'center', border: '2px solid var(--border)', borderRadius: 12 }}>
      <div style={{ width: 40, height: 40, border: '4px solid var(--primary)',
        borderTopColor: 'transparent', borderRadius: '50%',
        animation: 'spin 0.8s linear infinite' }} />
    </div>
  );

  return <div ref={canvasRef} style={{ borderRadius: 12, overflow: 'hidden', lineHeight: 0, display: 'inline-block' }} />;
}

function UpiPanel({ booking, upiId, setUpiId }) {
  const [copied, setCopied] = useState(false);
  const refNumber = booking?.referenceNumber || 'SPIP-BOOKING';
  const upiUri    = buildUpiUri(refNumber);

  const handleCopy = () => {
    navigator.clipboard.writeText(MERCHANT_UPI_ID).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      <div style={{ background: 'var(--bg-elevated)', borderRadius: 16, padding: 24,
        textAlign: 'center', marginBottom: 20, border: '1px solid var(--border)' }}>
        <p style={{ fontSize: 13, color: 'var(--primary-light)', fontWeight: 600, marginBottom: 16 }}>
          📱 Scan with any UPI app
        </p>
        <div style={{ display: 'inline-block', background: 'var(--bg-card)',
          borderRadius: 16, padding: 16, boxShadow: 'var(--shadow-glow)', marginBottom: 16 }}>
          <UpiQrCode upiUri={upiUri} size={200} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 16 }}>
          {[
            { name: 'GPay',    color: '#4285F4', icon: 'G' },
            { name: 'PhonePe', color: '#5f259f', icon: 'P' },
            { name: 'Paytm',   color: '#00BAF2', icon: '₹' },
            { name: 'BHIM',    color: '#FF6B00', icon: 'B' },
          ].map(app => (
            <div key={app.name} style={{ textAlign: 'center' }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: app.color,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff', fontWeight: 800, fontSize: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
                {app.icon}
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>{app.name}</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'var(--success)', color: '#fff',
          padding: '8px 20px', borderRadius: 30, fontSize: 16, fontWeight: 700 }}>
          ₹{TOKEN_AMOUNT.toLocaleString()}
          <span style={{ fontSize: 12, fontWeight: 400, opacity: 0.85 }}>Booking fee</span>
        </div>
      </div>

      <div style={{ background: 'var(--bg-elevated)', borderRadius: 12, padding: 14,
        marginBottom: 16, border: '1px solid var(--border)' }}>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6, fontWeight: 600 }}>
          Or pay directly to UPI ID
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ flex: 1, background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 8, padding: '10px 14px',
            fontFamily: 'monospace', fontSize: 14, color: 'var(--primary-light)', fontWeight: 700 }}>
            {MERCHANT_UPI_ID}
          </div>
          <button type="button" onClick={handleCopy} style={{
            padding: '10px 16px', borderRadius: 8, border: 'none',
            background: copied ? 'var(--success)' : 'var(--primary)',
            color: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 600,
            transition: 'background 0.2s', whiteSpace: 'nowrap' }}>
            {copied ? '✓ Copied!' : '📋 Copy'}
          </button>
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
          Ref: <strong style={{ color: 'var(--text)' }}>{refNumber}</strong> ·
          Amount: <strong style={{ color: 'var(--text)' }}>₹{TOKEN_AMOUNT}</strong>
        </div>
      </div>

      <div className="form-group">
        <label style={{ fontWeight: 600, color: 'var(--text)' }}>
          Enter UPI Transaction ID{' '}
          <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(after payment)</span>
        </label>
        <input className="form-control" value={upiId} onChange={e => setUpiId(e.target.value)}
          placeholder="e.g. 123456789012 (12-digit UTR / Transaction ID)"
          style={{ fontFamily: 'monospace', letterSpacing: 1 }} />
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
          Find this in your UPI app under 'Transaction History' after payment
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ── Summary field helper: visible on dark theme ───────────────────────────
function SummaryField({ label, value }) {
  return (
    <div style={{ background: 'var(--bg-elevated)', padding: 12, borderRadius: 8, border: '1px solid var(--border)' }}>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{label}</div>
      <div style={{ fontWeight: 700, color: 'var(--text)', fontSize: 14 }}>{value || '—'}</div>
    </div>
  );
}

export default function BookingPage() {
  const { plotId } = useParams();
  const navigate   = useNavigate();

  const [plot, setPlot]             = useState(null);
  const [booking, setBooking]       = useState(null);
  const [payment, setPayment]       = useState(null);
  const [step, setStep]             = useState(1);
  const [loading, setLoading]       = useState(true);
  const [payLoading, setPayLoading] = useState(false);
  const [countdown, setCountdown]   = useState(300);
  const timerRef = useRef(null);

  const [selectedMethod, setSelectedMethod] = useState('UPI');
  const [upiId,      setUpiId]      = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName,   setCardName]   = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv,    setCardCvv]    = useState('');
  const [bankName,   setBankName]   = useState('');
  const [accountNo,  setAccountNo]  = useState('');
  const [ifsc,       setIfsc]       = useState('');

  // ── Load plot ─────────────────────────────────────────────────────────────
  useEffect(() => {
    const numericId = Number(plotId);
    if (!numericId || isNaN(numericId)) {
      toast.error('Invalid plot ID'); setLoading(false); return;
    }
    plotService.getById(numericId)
      .then(r => {
        const plotData = r.data?.data || r.data;
        if (!plotData) { toast.error('Plot not found'); return; }
        if (plotData.status !== 'AVAILABLE') {
          toast.error(`Plot is ${plotData.status} and cannot be booked`);
          navigate('/plots'); return;
        }
        setPlot(plotData);
      })
      .catch(err => toast.error(err?.response?.data?.error || 'Failed to load plot details'))
      .finally(() => setLoading(false));
  }, [plotId, navigate]);

  // ── Countdown timer ───────────────────────────────────────────────────────
  useEffect(() => {
    if (step === 2 && booking) {
      const expiresAt = new Date(booking.blockExpiresAt).getTime();
      timerRef.current = setInterval(() => {
        const remaining = Math.floor((expiresAt - Date.now()) / 1000);
        if (remaining <= 0) {
          clearInterval(timerRef.current);
          setCountdown(0);
          toast.error('Session expired! Plot released.');
          navigate('/plots');
        } else { setCountdown(remaining); }
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [step, booking, navigate]);

  // ── Block plot ────────────────────────────────────────────────────────────
  const handleBlock = async () => {
    setLoading(true);
    try {
      const res = await bookingService.blockPlot({ plotId: Number(plotId), tokenAmount: TOKEN_AMOUNT });
      const bookingData = res.data?.data || res.data;
      setBooking(bookingData);
      setCountdown(bookingData.secondsRemaining || 300);
      setStep(2);
      toast.success('Plot blocked! Complete payment within 5 minutes.');
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to block plot. Please try again.');
    } finally { setLoading(false); }
  };

  // ── Build payment payload ────────────────────────────────────────────────
  const buildPaymentPayload = () => {
    const base = { bookingId: booking.id, paymentMethod: selectedMethod };
    switch (selectedMethod) {
      case 'UPI':
        if (!upiId.trim()) { toast.error('Enter the UPI Transaction ID from your payment app'); return null; }
        return { ...base, upiId, transactionReference: upiId };
      case 'CREDIT_CARD':
      case 'DEBIT_CARD':
        if (!cardNumber.replace(/\s/g, '') || !cardName || !cardExpiry || !cardCvv) {
          toast.error('Please fill all card details'); return null;
        }
        if (cardNumber.replace(/\s/g, '').length < 16) {
          toast.error('Enter a valid 16-digit card number'); return null;
        }
        return { ...base, cardNumber: cardNumber.replace(/\s/g, ''), cardName, cardExpiry, cardCvv };
      case 'NET_BANKING':
        if (!bankName || !accountNo || !ifsc.trim()) {
          toast.error('Please fill all net banking details'); return null;
        }
        return { ...base, bankName, accountNumber: accountNo, ifscCode: ifsc };
      case 'CASH':
        return { ...base };
      default:
        return null;
    }
  };

  // ── Submit payment ────────────────────────────────────────────────────────
  const handlePayment = async () => {
    const payload = buildPaymentPayload();
    if (!payload) return;
    setPayLoading(true);
    try {
      const res = await bookingService.initiatePayment(payload);
      const paymentData = res.data?.data || res.data;
      setPayment(paymentData);
      clearInterval(timerRef.current);
      setStep(4);
      if (paymentData.status === 'SUCCESS') toast.success('🎉 Payment successful! Booking confirmed.');
      else if (selectedMethod === 'CASH') toast.info('Cash payment request submitted. Visit our office to complete.');
      else toast.error('Payment failed. Plot has been released.');
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Payment failed. Please try again.');
    } finally { setPayLoading(false); }
  };

  const fmt = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const timerColor = countdown < 60 ? 'var(--danger)' : countdown < 120 ? 'var(--warning)' : 'var(--success)';

  if (loading) return <div className="spinner" />;
  if (!plot)   return <div className="container page"><p>Plot not found.</p></div>;

  // Normalize plot field names
  const plotNumber   = plot.plotNumber || '—';
  const projectName  = plot.projectName || plot.project?.projectName || '—';
  const areaSqft     = plot.areaSqft || plot.area || null;
  const facing       = plot.facingDirection || plot.facing || null;
  const pricePerSqft = plot.pricePerSqft || null;
  const totalPrice   = plot.totalPrice || null;

  return (
    <div className="container page" style={{ maxWidth: 700 }}>
      <h1 className="page-title">🏠 Book Plot {plotNumber}</h1>

      {/* ── Progress Steps ── */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 32 }}>
        {['Review', 'Blocked', 'Payment', 'Confirmed'].map((s, i) => (
          <div key={s} style={{ flex: 1, textAlign: 'center' }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%', margin: '0 auto 6px',
              background: step > i ? 'var(--success)' : step === i + 1 ? 'var(--primary)' : 'var(--bg-elevated)',
              color: step > i || step === i + 1 ? '#fff' : 'var(--text-muted)',
              border: `2px solid ${step > i ? 'var(--success)' : step === i + 1 ? 'var(--primary)' : 'var(--border)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: 14,
            }}>
              {step > i ? '✓' : i + 1}
            </div>
            <div style={{ fontSize: 12, color: step === i + 1 ? 'var(--primary-light)' : 'var(--text-muted)' }}>{s}</div>
          </div>
        ))}
      </div>

      {/* ── STEP 1: Review ── */}
      {step === 1 && (
        <div className="card">
          <h3 style={{ color: 'var(--primary-light)', marginBottom: 16 }}>Plot Summary</h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
            <SummaryField label="Plot Number" value={plotNumber} />
            <SummaryField label="Project"     value={projectName} />
            <SummaryField label="Area"        value={areaSqft ? `${Number(areaSqft).toLocaleString()} sqft` : '—'} />
            <SummaryField label="Facing"      value={facing ? facing.replace(/_/g, ' ') : '—'} />
            <SummaryField label="Price/sqft"  value={pricePerSqft ? `₹${Number(pricePerSqft).toLocaleString()}` : '—'} />
            <SummaryField label="Total Price" value={totalPrice ? `₹${Number(totalPrice).toLocaleString()}` : '—'} />
          </div>

          <div className="form-group" style={{ marginBottom: 16 }}>
            <label style={{ fontWeight: 600, color: 'var(--text)' }}>TOKEN AMOUNT — ADVANCE DEPOSIT</label>
            <div style={{
              background: 'rgba(16,185,129,0.12)', border: '2px solid var(--success)',
              borderRadius: 8, padding: '12px 16px', fontSize: 22, fontWeight: 700,
              color: 'var(--success)', display: 'flex', alignItems: 'center', gap: 10,
            }}>
              ₹{TOKEN_AMOUNT.toLocaleString()}
              <span style={{ fontSize: 12, color: 'var(--text-sec)', fontWeight: 400 }}>
                fixed booking fee (non-refundable)
              </span>
            </div>
          </div>

          <div style={{ background: 'rgba(245,158,11,0.12)', borderRadius: 8, padding: 12,
            marginBottom: 16, border: '1px solid rgba(245,158,11,0.3)' }}>
            <p style={{ fontSize: 13, color: 'var(--warning)' }}>
              ⏱ <strong>Important:</strong> Once blocked, you have <strong>5 minutes</strong> to
              complete payment. The plot will be automatically released if payment is not made.
            </p>
          </div>

          <button className="btn btn-primary" style={{ width: '100%', padding: 14 }}
            onClick={handleBlock} disabled={loading}>
            {loading ? 'Blocking…' : '🔒 Block Plot & Proceed to Payment'}
          </button>
        </div>
      )}

      {/* ── STEP 2: Blocked + Timer ── */}
      {step === 2 && booking && (
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>🔒</div>
          <h3 style={{ color: 'var(--primary-light)', marginBottom: 4 }}>Plot Blocked!</h3>
          <p style={{ color: 'var(--text-sec)', marginBottom: 24, fontSize: 14 }}>
            Ref: <strong style={{ color: 'var(--text)' }}>{booking.referenceNumber}</strong>
          </p>
          <div style={{ fontSize: 56, fontWeight: 800, color: timerColor, fontFamily: 'monospace', marginBottom: 8 }}>
            {fmt(countdown)}
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 28 }}>
            Time remaining to complete payment
          </p>
          <div style={{ background: 'var(--bg-elevated)', borderRadius: 10, padding: 16,
            marginBottom: 16, border: '1px solid var(--border)' }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--primary-light)' }}>
              ₹{TOKEN_AMOUNT.toLocaleString()}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-sec)' }}>Booking token fee payable now</div>
          </div>
          <div style={{ background: 'var(--bg-elevated)', borderRadius: 10, padding: 12,
            marginBottom: 24, border: '1px solid var(--border)' }}>
            <div style={{ fontSize: 14, color: 'var(--text-sec)' }}>
              Total plot price:{' '}
              <strong style={{ color: 'var(--text)' }}>
                ₹{Number(booking.totalAmount || totalPrice || 0).toLocaleString()}
              </strong>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginTop: 2 }}>
                (remaining balance payable at registration)
              </span>
            </div>
          </div>
          <button className="btn btn-accent" style={{ width: '100%', padding: 14, fontSize: 16 }}
            onClick={() => setStep(3)}>
            💳 Choose Payment Method
          </button>
        </div>
      )}

      {/* ── STEP 3: Payment ── */}
      {step === 3 && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ color: 'var(--primary-light)' }}>💳 Payment</h3>
            <div style={{ fontSize: 24, fontWeight: 700, color: timerColor, fontFamily: 'monospace' }}>
              ⏱ {fmt(countdown)}
            </div>
          </div>

          {/* Amount summary */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, background: 'rgba(16,185,129,0.12)', borderRadius: 8,
              padding: 14, border: '2px solid var(--success)' }}>
              <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--success)' }}>
                ₹{TOKEN_AMOUNT.toLocaleString()}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>Token booking fee (pay now)</div>
            </div>
            <div style={{ flex: 1, background: 'var(--bg-elevated)', borderRadius: 8,
              padding: 14, border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 14, color: 'var(--primary-light)', fontWeight: 600 }}>
                Plot {booking?.plotNumber || plotNumber}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-sec)' }}>
                Total: ₹{Number(booking?.totalAmount || totalPrice || 0).toLocaleString()} (at registration)
              </div>
            </div>
          </div>

          {/* Method selector */}
          <label style={{ fontWeight: 600, marginBottom: 10, display: 'block', color: 'var(--text)' }}>
            Select Payment Method
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 24 }}>
            {PAYMENT_METHODS.map(m => (
              <button key={m.id} type="button" onClick={() => setSelectedMethod(m.id)} style={{
                padding: '10px 8px', borderRadius: 10, cursor: 'pointer',
                border: `2px solid ${selectedMethod === m.id ? 'var(--primary)' : 'var(--border)'}`,
                background: selectedMethod === m.id ? 'rgba(99,102,241,0.15)' : 'var(--bg-elevated)',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                transition: 'all 0.15s',
              }}>
                <span style={{ fontSize: 22 }}>{m.icon}</span>
                <span style={{ fontSize: 11, fontWeight: 700,
                  color: selectedMethod === m.id ? 'var(--primary-light)' : 'var(--text-sec)' }}>
                  {m.label}
                </span>
                <span style={{ fontSize: 10, color: 'var(--text-muted)', textAlign: 'center' }}>{m.desc}</span>
              </button>
            ))}
          </div>

          {/* UPI */}
          {selectedMethod === 'UPI' && (
            <UpiPanel booking={booking} upiId={upiId} setUpiId={setUpiId} />
          )}

          {/* Card */}
          {(selectedMethod === 'CREDIT_CARD' || selectedMethod === 'DEBIT_CARD') && (
            <>
              <div className="form-group">
                <label>Card Number</label>
                <input className="form-control" value={cardNumber} maxLength={19}
                  placeholder="1234 5678 9012 3456"
                  onChange={e => setCardNumber(e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim())} />
              </div>
              <div className="form-group">
                <label>Cardholder Name</label>
                <input className="form-control" value={cardName} placeholder="Name as on card"
                  onChange={e => setCardName(e.target.value)} />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label>Expiry (MM/YY)</label>
                  <input className="form-control" value={cardExpiry} maxLength={5} placeholder="MM/YY"
                    onChange={e => {
                      let v = e.target.value.replace(/\D/g, '');
                      if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2, 4);
                      setCardExpiry(v);
                    }} />
                </div>
                <div className="form-group">
                  <label>CVV</label>
                  <input className="form-control" value={cardCvv} maxLength={4}
                    placeholder="•••" type="password"
                    onChange={e => setCardCvv(e.target.value.replace(/\D/g, ''))} />
                </div>
              </div>
              <div style={{ background: 'rgba(245,158,11,0.12)', borderRadius: 8, padding: 10,
                marginBottom: 12, fontSize: 12, color: 'var(--warning)', border: '1px solid rgba(245,158,11,0.3)' }}>
                🔒 Card details are encrypted and secure. We do not store your card data.
              </div>
            </>
          )}

          {/* Net Banking */}
          {selectedMethod === 'NET_BANKING' && (
            <>
              <div className="form-group">
                <label>Select Bank</label>
                <select className="form-control" value={bankName} onChange={e => setBankName(e.target.value)}>
                  <option value="">— Select your bank —</option>
                  {['SBI', 'HDFC', 'ICICI', 'Axis Bank', 'Kotak', 'PNB', 'Bank of Baroda',
                    'Canara Bank', 'Union Bank', 'Indian Bank', 'Other'].map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Account Number</label>
                <input className="form-control" value={accountNo}
                  placeholder="Your bank account number"
                  onChange={e => setAccountNo(e.target.value.replace(/\D/g, ''))} />
              </div>
              <div className="form-group">
                <label>IFSC Code</label>
                <input className="form-control" value={ifsc} placeholder="e.g. SBIN0001234"
                  style={{ textTransform: 'uppercase' }}
                  onChange={e => setIfsc(e.target.value.toUpperCase())} />
              </div>
            </>
          )}

          {/* Cash on Site */}
          {selectedMethod === 'CASH' && (
            <div style={{ background: 'rgba(16,185,129,0.1)', borderRadius: 10, padding: 16,
              marginBottom: 16, border: '1px solid rgba(16,185,129,0.3)' }}>
              <div style={{ fontWeight: 600, color: 'var(--success)', marginBottom: 8 }}>
                💵 Cash on Site Instructions
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: 'var(--text-sec)', lineHeight: 1.7 }}>
                <li>Visit our office with the exact token amount of <strong style={{ color: 'var(--text)' }}>₹{TOKEN_AMOUNT}</strong>.</li>
                <li>Bring a valid government photo ID (Aadhaar / PAN / Passport).</li>
                <li>Office hours: Monday – Saturday, 10 AM – 6 PM.</li>
                <li>Your booking ref will be sent by email after confirmation.</li>
              </ul>
            </div>
          )}

          <button className="btn btn-primary" style={{ width: '100%', padding: 14, fontSize: 16, marginTop: 8 }}
            onClick={handlePayment} disabled={payLoading}>
            {payLoading ? 'Processing…'
              : selectedMethod === 'CASH' ? '📋 Submit Cash Payment Request'
              : `✅ Pay ₹${TOKEN_AMOUNT.toLocaleString()} Now`}
          </button>
        </div>
      )}

      {/* ── STEP 4: Done ── */}
      {step === 4 && payment && (
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 64 }}>
            {payment.status === 'SUCCESS' ? '🎉' : selectedMethod === 'CASH' ? '📋' : '❌'}
          </div>
          <h3 style={{ fontSize: 22, margin: '12px 0',
            color: payment.status === 'SUCCESS' ? 'var(--success)'
              : selectedMethod === 'CASH' ? 'var(--primary-light)' : 'var(--danger)' }}>
            {payment.status === 'SUCCESS' ? 'Booking Confirmed!'
              : selectedMethod === 'CASH' ? 'Cash Request Submitted!'
              : 'Payment Failed'}
          </h3>
          <p style={{ color: 'var(--text-sec)', marginBottom: 20 }}>{payment.message}</p>

          {(payment.status === 'SUCCESS' || selectedMethod === 'CASH') && (
            <div style={{ background: 'rgba(16,185,129,0.1)', borderRadius: 10, padding: 16,
              marginBottom: 20, border: '1px solid rgba(16,185,129,0.3)' }}>
              <p style={{ fontSize: 13, color: 'var(--text-sec)' }}>
                Transaction ID: <strong style={{ color: 'var(--text)' }}>{payment.transactionId || upiId || '—'}</strong>
              </p>
              <p style={{ fontSize: 13, color: 'var(--text-sec)' }}>
                Ref: <strong style={{ color: 'var(--text)' }}>{payment.referenceNumber}</strong>
              </p>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
                {selectedMethod === 'CASH'
                  ? 'Visit our office to complete your cash payment and finalise the booking.'
                  : 'Your token payment is confirmed. Remaining balance payable at registration.'}
              </p>
            </div>
          )}

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button className="btn btn-outline" onClick={() => navigate('/')}>Dashboard</button>
            <button className="btn btn-primary" onClick={() => navigate('/plots')}>Browse More</button>
          </div>
        </div>
      )}
    </div>
  );
}