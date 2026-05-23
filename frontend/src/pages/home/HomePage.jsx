// src/pages/home/HomePage.jsx
// Public landing page shown at "/" when user is not logged in
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

/* ─── animated counter hook ─── */
function useCounter(target, duration = 1800) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      let start = 0;
      const step = target / (duration / 16);
      const tick = () => {
        start += step;
        if (start < target) { setCount(Math.floor(start)); requestAnimationFrame(tick); }
        else setCount(target);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.3 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, duration]);
  return [count, ref];
}

/* ─── floating orbs background ─── */
function Orbs() {
  return (
    <div style={{ position:'fixed', inset:0, pointerEvents:'none', overflow:'hidden', zIndex:0 }}>
      {[
        { w:600, h:600, top:'-10%', left:'-10%', c:'rgba(99,102,241,0.12)', anim:'orbFloat1 18s ease-in-out infinite' },
        { w:500, h:500, top:'40%',  right:'-8%', c:'rgba(6,182,212,0.09)',  anim:'orbFloat2 22s ease-in-out infinite' },
        { w:400, h:400, bottom:'-5%',left:'30%', c:'rgba(139,92,246,0.08)',anim:'orbFloat3 15s ease-in-out infinite' },
      ].map((o,i) => (
        <div key={i} style={{
          position:'absolute', width:o.w, height:o.h,
          top:o.top, left:o.left, right:o.right, bottom:o.bottom,
          borderRadius:'50%', background:o.c,
          filter:'blur(80px)', animation:o.anim,
        }}/>
      ))}
    </div>
  );
}

/* ─── grid dots background ─── */
function GridDots() {
  return (
    <div style={{
      position:'fixed', inset:0, pointerEvents:'none', zIndex:0,
      backgroundImage: 'radial-gradient(circle, rgba(99,102,241,0.15) 1px, transparent 1px)',
      backgroundSize: '40px 40px',
      maskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 40%, transparent 100%)',
    }}/>
  );
}

/* ─── Stat counter card ─── */
function StatCard({ target, suffix, label, prefix }) {
  const [count, ref] = useCounter(target);
  return (
    <div ref={ref} style={styles.statCard}>
      <div style={styles.statValue}>
        {prefix}{count.toLocaleString()}{suffix}
      </div>
      <div style={styles.statLabel}>{label}</div>
    </div>
  );
}

/* ─── Feature card ─── */
function FeatureCard({ icon, title, desc, delay }) {
  return (
    <div style={{ ...styles.featureCard, animationDelay: delay }}>
      <div style={styles.featureIcon}>{icon}</div>
      <h3 style={styles.featureTitle}>{title}</h3>
      <p style={styles.featureDesc}>{desc}</p>
    </div>
  );
}

/* ─── City pill ─── */
function CityPill({ city, plots, state }) {
  return (
    <div style={styles.cityPill}>
      <div style={styles.cityDot} />
      <div>
        <div style={styles.cityName}>{city}</div>
        <div style={styles.cityMeta}>{state} · {plots}+ plots</div>
      </div>
    </div>
  );
}

/* ─── Step card ─── */
function StepCard({ num, title, desc }) {
  return (
    <div style={styles.stepCard}>
      <div style={styles.stepNum}>{num}</div>
      <h3 style={styles.stepTitle}>{title}</h3>
      <p style={styles.stepDesc}>{desc}</p>
    </div>
  );
}

/* ─── Testimonial ─── */
function Testimonial({ name, role, city, text, rating }) {
  return (
    <div style={styles.testimonialCard}>
      <div style={{ marginBottom:12 }}>
        {'★'.repeat(rating)}<span style={{ color:'var(--text-muted)' }}>{'★'.repeat(5-rating)}</span>
      </div>
      <p style={styles.testimonialText}>"{text}"</p>
      <div style={styles.testimonialAuthor}>
        <div style={styles.testimonialAvatar}>{name[0]}</div>
        <div>
          <div style={{ fontWeight:700, fontSize:14, color:'var(--text)' }}>{name}</div>
          <div style={{ fontSize:12, color:'var(--text-muted)' }}>{role} · {city}</div>
        </div>
      </div>
    </div>
  );
}

/* ════════════════ MAIN PAGE ════════════════ */
export default function HomePage() {
  const [scrollY, setScrollY] = useState(0);
  useEffect(() => {
    const handler = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const heroY = scrollY * 0.3;

  return (
    <div style={{ position:'relative', overflow:'hidden' }}>
      <Orbs />
      <GridDots />

      {/* ══════ HERO ══════ */}
      <section style={{ ...styles.hero, transform:`translateY(${heroY}px)` }}>
        {/* Top badge */}
        <div style={styles.heroBadge}>
          <span style={styles.heroBadgeDot} />
          India's #1 AI-Powered Plot Investment Platform
        </div>

        <h1 style={styles.heroTitle}>
          Invest Smarter in<br />
          <span style={styles.heroGrad}>Prime Plots</span><br />
          Across India
        </h1>

        <p style={styles.heroSub}>
          Discover 200+ verified plotted developments with AI-driven insights,<br />
          transparent pricing &amp; escrow-secured payments — all in one platform.
        </p>

        <div style={styles.heroCTA}>
          <Link to="/plots" style={styles.ctaPrimary}>
            🗺️ &nbsp;Explore Plots
          </Link>
          <Link to="/register" style={styles.ctaOutline}>
            Get Started Free →
          </Link>
        </div>

        {/* Trust pills */}
        <div style={styles.trustRow}>
          {['RERA Verified', 'Escrow Payments', 'AI Analytics', 'Zero Brokerage'].map(t => (
            <span key={t} style={styles.trustPill}>
              <span style={{ color:'#10b981', marginRight:5 }}>✓</span>{t}
            </span>
          ))}
        </div>

        {/* Hero card mock */}
        <div style={styles.heroCard}>
          <div style={styles.heroCardInner}>
            {[
              { num:'P-001', area:'1,200', price:'₹54L', status:'AVAILABLE', type:'Corner' },
              { num:'P-047', area:'900',   price:'₹38L', status:'AVAILABLE', type:'Regular' },
              { num:'P-112', area:'1,800', price:'₹81L', status:'SOLD',      type:'Park Facing' },
            ].map((p, i) => (
              <div key={i} style={{ ...styles.heroPlotRow, animationDelay:`${i*0.15}s` }}>
                <div>
                  <div style={{ fontWeight:700, color:'var(--text)', fontSize:13 }}>{p.num}</div>
                  <div style={{ fontSize:11, color:'var(--text-muted)' }}>{p.type} · {p.area} sqft</div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontWeight:700, color:'var(--primary-light)', fontSize:13 }}>{p.price}</div>
                  <span style={{
                    fontSize:10, fontWeight:700, padding:'2px 8px', borderRadius:99,
                    background: p.status === 'AVAILABLE' ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.12)',
                    color: p.status === 'AVAILABLE' ? '#10b981' : '#f87171',
                  }}>{p.status}</span>
                </div>
              </div>
            ))}
            <div style={styles.heroCardFooter}>
              <span style={{ color:'var(--text-muted)', fontSize:11 }}>Live from Green Valley 1</span>
              <span style={{ color:'var(--accent)', fontSize:11, fontWeight:600 }}>🟢 LIVE</span>
            </div>
          </div>
        </div>
      </section>

      {/* ══════ STATS ══════ */}
      <section style={styles.statsSection}>
        <div style={styles.statsDivider}/>
        <div style={styles.statsGrid}>
          <StatCard target={205}    suffix="+"  label="Active Projects"    />
          <StatCard target={18000}  suffix="+"  label="Plots Listed"       />
          <StatCard target={6}      suffix=""   label="Major Cities"       prefix="" />
          <StatCard target={4200}   suffix="Cr" label="Total Plot Value"   prefix="₹" />
        </div>
        <div style={styles.statsDivider}/>
      </section>

      {/* ══════ FEATURES ══════ */}
      <section style={styles.section}>
        <div style={styles.sectionLabel}>Why SPIP?</div>
        <h2 style={styles.sectionTitle}>
          Everything You Need to<br />
          <span style={styles.heroGrad}>Invest with Confidence</span>
        </h2>
        <div style={styles.featuresGrid}>
          <FeatureCard delay="0s"    icon="🤖" title="AI-Powered Analytics"   desc="ROI projections, appreciation forecasts and risk scoring powered by machine learning on 10+ years of market data." />
          <FeatureCard delay="0.1s"  icon="🔐" title="Escrow-Secured Payments" desc="Your money is held in escrow and released only after ownership transfer is verified — full protection for every rupee." />
          <FeatureCard delay="0.2s"  icon="⚖️" title="Instant Plot Comparison"  desc="Compare up to 4 plots side-by-side on area, price/sqft, location, amenities, facing and more in seconds." />
          <FeatureCard delay="0.3s"  icon="✅" title="RERA Verified Only"       desc="Every project is RERA registered. We display RERA numbers, expiry dates and legal clearance status upfront." />
          <FeatureCard delay="0.4s"  icon="📊" title="Live Market Insights"     desc="Real-time price trends, demand heatmaps and investment rankings for Bengaluru, Hyderabad, Pune & more." />
          <FeatureCard delay="0.5s"  icon="🏗️" title="Direct from Builders"    desc="No middlemen. Connect directly with verified, KYC-approved builders. Save 2-4% brokerage on every deal." />
        </div>
      </section>

      {/* ══════ CITIES ══════ */}
      <section style={{ ...styles.section, background:'rgba(99,102,241,0.04)', borderRadius:28, margin:'0 24px', padding:'64px 48px' }}>
        <div style={styles.sectionLabel}>Coverage</div>
        <h2 style={styles.sectionTitle}>
          Prime Locations Across India
        </h2>
        <div style={styles.citiesGrid}>
          <CityPill city="Bengaluru"  state="Karnataka"    plots={5500} />
          <CityPill city="Hyderabad"  state="Telangana"    plots={4000} />
          <CityPill city="Chennai"    state="Tamil Nadu"   plots={3500} />
          <CityPill city="Pune"       state="Maharashtra"  plots={3000} />
          <CityPill city="Ahmedabad"  state="Gujarat"      plots={2500} />
          <CityPill city="Mysuru"     state="Karnataka"    plots={2000} />
        </div>
        <div style={{ textAlign:'center', marginTop:40 }}>
          <Link to="/plots" style={styles.ctaPrimary}>
            Browse All Cities →
          </Link>
        </div>
      </section>

      {/* ══════ HOW IT WORKS ══════ */}
      <section style={styles.section}>
        <div style={styles.sectionLabel}>Process</div>
        <h2 style={styles.sectionTitle}>
          Book a Plot in<br />
          <span style={styles.heroGrad}>4 Simple Steps</span>
        </h2>
        <div style={styles.stepsGrid}>
          <StepCard num="01" title="Create Account"   desc="Register free in 60 seconds with email OTP verification. No paperwork." />
          <StepCard num="02" title="Explore & Filter" desc="Browse 200+ projects by city, price, area, facing & amenities with smart filters." />
          <StepCard num="03" title="Compare & Decide" desc="Use our AI comparison tool to shortlist the best plots for your budget & goals." />
          <StepCard num="04" title="Book & Pay Safe"  desc="Pay via UPI/NEFT into escrow. Money releases only on confirmed ownership transfer." />
        </div>
      </section>

      {/* ══════ TESTIMONIALS ══════ */}
      <section style={styles.section}>
        <div style={styles.sectionLabel}>Reviews</div>
        <h2 style={styles.sectionTitle}>Trusted by Investors Nationwide</h2>
        <div style={styles.testimonialsGrid}>
          <Testimonial
            name="Ananya Krishnan" role="IT Professional" city="Bengaluru" rating={5}
            text="Bought a 1,200 sqft corner plot in Whitefield through SPIP. The escrow payment gave me complete peace of mind. Appreciated 28% in 18 months!" />
          <Testimonial
            name="Rajesh Mehta" role="Entrepreneur" city="Hyderabad" rating={5}
            text="The AI analytics feature showed me exactly which areas were appreciating fastest. Ended up booking 2 plots. Best investment decision of my life." />
          <Testimonial
            name="Priya Sundaram" role="Doctor" city="Chennai" rating={4}
            text="As a first-time investor, the legal clarity and RERA verification gave me confidence. The comparison tool made my decision so easy." />
        </div>
      </section>

      {/* ══════ CTA BANNER ══════ */}
      <section style={styles.ctaBanner}>
        <div style={styles.ctaBannerGlow} />
        <div style={{ position:'relative', zIndex:1, textAlign:'center' }}>
          <div style={styles.sectionLabel}>Start Today</div>
          <h2 style={{ fontSize:'clamp(28px,4vw,48px)', fontFamily:"'Space Grotesk',sans-serif", marginBottom:16, color:'#fff' }}>
            Your Next Best Investment<br />Is One Click Away
          </h2>
          <p style={{ color:'rgba(255,255,255,0.7)', marginBottom:36, fontSize:16 }}>
            Join 12,000+ investors already growing wealth on SPIP
          </p>
          <div style={{ display:'flex', gap:16, justifyContent:'center', flexWrap:'wrap' }}>
            <Link to="/register" style={{ ...styles.ctaPrimary, background:'#fff', color:'#4f46e5', fontWeight:700 }}>
              Create Free Account
            </Link>
            <Link to="/plots" style={{ ...styles.ctaOutline, borderColor:'rgba(255,255,255,0.35)', color:'#fff' }}>
              Browse Projects →
            </Link>
          </div>
        </div>
      </section>

      {/* ══════ FOOTER ══════ */}
      <footer style={styles.footer}>
        <div style={styles.footerInner}>
          <div style={styles.footerBrand}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12 }}>
              <span style={{ fontSize:28, filter:'drop-shadow(0 0 10px rgba(99,102,241,0.5))' }}>⬡</span>
              <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:22, fontWeight:800, color:'var(--text)' }}>SPIP</span>
              <span style={{ fontSize:10, fontWeight:700, background:'var(--grad-primary)', color:'#fff', padding:'2px 7px', borderRadius:99 }}>AI</span>
            </div>
            <p style={{ color:'var(--text-muted)', fontSize:13, lineHeight:1.7 }}>
              Smart Plot Investment Platform.<br />India's most transparent way to buy plots.
            </p>
          </div>
          <div style={styles.footerLinks}>
            <div style={styles.footerCol}>
              <div style={styles.footerColTitle}>Platform</div>
              <Link to="/plots"    style={styles.footerLink}>Browse Plots</Link>
              <Link to="/compare"  style={styles.footerLink}>Compare Plots</Link>
              <Link to="/analytics"style={styles.footerLink}>AI Analytics</Link>
            </div>
            <div style={styles.footerCol}>
              <div style={styles.footerColTitle}>Company</div>
              <span style={styles.footerLink}>About Us</span>
              <span style={styles.footerLink}>Careers</span>
              <span style={styles.footerLink}>Blog</span>
            </div>
            <div style={styles.footerCol}>
              <div style={styles.footerColTitle}>Legal</div>
              <span style={styles.footerLink}>Privacy Policy</span>
              <span style={styles.footerLink}>Terms of Service</span>
              <span style={styles.footerLink}>RERA Info</span>
            </div>
          </div>
        </div>
        <div style={styles.footerBottom}>
          <span>© 2024 Smart Plot Investment Platform (SPIP). All rights reserved.</span>
          <span>Made with ♥ for Indian investors</span>
        </div>
      </footer>

      <style>{`
        @keyframes orbFloat1 {
          0%,100% { transform: translate(0,0) scale(1); }
          33% { transform: translate(40px,-30px) scale(1.05); }
          66% { transform: translate(-20px,20px) scale(0.97); }
        }
        @keyframes orbFloat2 {
          0%,100% { transform: translate(0,0) scale(1); }
          50% { transform: translate(-50px,30px) scale(1.08); }
        }
        @keyframes orbFloat3 {
          0%,100% { transform: translate(0,0) scale(1); }
          40% { transform: translate(30px,-40px) scale(1.04); }
        }
        @keyframes fadeSlideUp {
          from { opacity:0; transform:translateY(32px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes plotRowIn {
          from { opacity:0; transform:translateX(-16px); }
          to   { opacity:1; transform:translateX(0); }
        }
        @keyframes pulse {
          0%,100% { box-shadow: 0 0 0 0 rgba(99,102,241,0.4); }
          50%     { box-shadow: 0 0 0 8px rgba(99,102,241,0); }
        }
      `}</style>
    </div>
  );
}

/* ─── STYLES ─── */
const styles = {
  /* Hero */
  hero: {
    position:'relative', zIndex:1,
    minHeight:'100vh', display:'flex', flexDirection:'column',
    alignItems:'center', justifyContent:'center', textAlign:'center',
    padding:'120px 24px 80px',
    willChange:'transform',
  },
  heroBadge: {
    display:'inline-flex', alignItems:'center', gap:8,
    fontSize:12, fontWeight:700, letterSpacing:'0.06em',
    color:'var(--primary-light)',
    background:'rgba(99,102,241,0.12)', border:'1px solid rgba(99,102,241,0.3)',
    padding:'7px 16px', borderRadius:99, marginBottom:28,
    animation:'fadeSlideUp 0.6s ease both',
  },
  heroBadgeDot: {
    width:7, height:7, borderRadius:'50%', background:'#10b981',
    animation:'pulse 2s infinite',
    display:'inline-block',
  },
  heroTitle: {
    fontSize:'clamp(40px,6vw,80px)',
    fontFamily:"'Space Grotesk',sans-serif",
    fontWeight:800, lineHeight:1.1, marginBottom:24, color:'var(--text)',
    animation:'fadeSlideUp 0.6s ease 0.1s both',
  },
  heroGrad: {
    background:'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
    WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
    backgroundClip:'text',
  },
  heroSub: {
    fontSize:'clamp(15px,1.8vw,18px)', color:'var(--text-sec)', lineHeight:1.7,
    maxWidth:580, margin:'0 auto 36px',
    animation:'fadeSlideUp 0.6s ease 0.2s both',
  },
  heroCTA: {
    display:'flex', gap:16, flexWrap:'wrap', justifyContent:'center',
    animation:'fadeSlideUp 0.6s ease 0.3s both', marginBottom:28,
  },
  ctaPrimary: {
    display:'inline-flex', alignItems:'center', gap:8,
    padding:'14px 32px', borderRadius:12,
    background:'linear-gradient(135deg, #6366f1, #4f46e5)',
    color:'#fff', fontWeight:700, fontSize:15,
    boxShadow:'0 4px 20px rgba(99,102,241,0.45)',
    transition:'all .2s', border:'none', cursor:'pointer',
    textDecoration:'none',
  },
  ctaOutline: {
    display:'inline-flex', alignItems:'center', gap:8,
    padding:'14px 32px', borderRadius:12,
    border:'1.5px solid rgba(99,102,241,0.4)', color:'var(--primary-light)',
    fontWeight:700, fontSize:15, background:'transparent',
    transition:'all .2s', cursor:'pointer', textDecoration:'none',
  },
  trustRow: {
    display:'flex', flexWrap:'wrap', gap:10, justifyContent:'center',
    animation:'fadeSlideUp 0.6s ease 0.4s both',
    marginBottom:60,
  },
  trustPill: {
    fontSize:12, fontWeight:600, color:'var(--text-sec)',
    background:'rgba(255,255,255,0.05)', border:'1px solid var(--border)',
    padding:'5px 14px', borderRadius:99,
  },
  /* Hero card */
  heroCard: {
    position:'relative', zIndex:2,
    background:'rgba(20,22,40,0.9)',
    border:'1px solid rgba(99,102,241,0.25)',
    borderRadius:16, width:'100%', maxWidth:460,
    backdropFilter:'blur(24px)',
    boxShadow:'0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(99,102,241,0.15)',
    animation:'fadeSlideUp 0.7s ease 0.5s both',
    overflow:'hidden',
  },
  heroCardInner: { padding:20 },
  heroPlotRow: {
    display:'flex', justifyContent:'space-between', alignItems:'center',
    padding:'10px 0', borderBottom:'1px solid rgba(99,102,241,0.1)',
    animation:'plotRowIn 0.5s ease both',
  },
  heroCardFooter: {
    display:'flex', justifyContent:'space-between', alignItems:'center',
    paddingTop:12, fontSize:11,
  },

  /* Stats */
  statsSection: {
    position:'relative', zIndex:1,
    padding:'40px 24px',
  },
  statsDivider: {
    height:1,
    background:'linear-gradient(90deg, transparent, rgba(99,102,241,0.3), rgba(6,182,212,0.3), transparent)',
  },
  statsGrid: {
    display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',
    gap:1, padding:'32px 0',
  },
  statCard: {
    textAlign:'center', padding:'24px 16px',
    borderRight:'1px solid var(--border)',
  },
  statValue: {
    fontSize:'clamp(32px,4vw,48px)',
    fontFamily:"'Space Grotesk',sans-serif", fontWeight:800,
    background:'linear-gradient(135deg, #6366f1, #06b6d4)',
    WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
    backgroundClip:'text', marginBottom:8,
  },
  statLabel: {
    fontSize:13, color:'var(--text-muted)', fontWeight:600,
    letterSpacing:'0.05em', textTransform:'uppercase',
  },

  /* Sections */
  section: {
    position:'relative', zIndex:1,
    padding:'80px 24px', maxWidth:1200, margin:'0 auto',
  },
  sectionLabel: {
    fontSize:11, fontWeight:800, letterSpacing:'0.12em',
    textTransform:'uppercase', color:'var(--primary-light)',
    marginBottom:16, display:'flex', alignItems:'center', gap:8,
  },
  sectionTitle: {
    fontSize:'clamp(28px,4vw,48px)',
    fontFamily:"'Space Grotesk',sans-serif", fontWeight:800,
    marginBottom:48, lineHeight:1.2, color:'var(--text)',
  },

  /* Features */
  featuresGrid: {
    display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))', gap:20,
  },
  featureCard: {
    padding:'28px 24px',
    background:'linear-gradient(135deg, rgba(99,102,241,0.06), rgba(6,182,212,0.04))',
    border:'1px solid var(--border)',
    borderRadius:16, transition:'all .25s',
    animation:'fadeSlideUp 0.5s ease both',
    cursor:'default',
  },
  featureIcon: {
    fontSize:32, marginBottom:14,
    filter:'drop-shadow(0 0 8px rgba(99,102,241,0.4))',
  },
  featureTitle: {
    fontSize:16, fontWeight:700, color:'var(--text)', marginBottom:8,
  },
  featureDesc: {
    fontSize:13, color:'var(--text-sec)', lineHeight:1.7,
  },

  /* Cities */
  citiesGrid: {
    display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:14,
  },
  cityPill: {
    display:'flex', alignItems:'center', gap:14,
    padding:'18px 20px', borderRadius:14,
    background:'var(--bg-card)', border:'1px solid var(--border)',
    transition:'all .2s',
  },
  cityDot: {
    width:10, height:10, borderRadius:'50%', flexShrink:0,
    background:'linear-gradient(135deg, #6366f1, #06b6d4)',
    boxShadow:'0 0 8px rgba(99,102,241,0.5)',
  },
  cityName: { fontSize:15, fontWeight:700, color:'var(--text)', marginBottom:2 },
  cityMeta: { fontSize:12, color:'var(--text-muted)' },

  /* Steps */
  stepsGrid: {
    display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:20,
  },
  stepCard: {
    padding:'28px 24px',
    background:'var(--bg-card)', border:'1px solid var(--border)',
    borderRadius:16, position:'relative',
  },
  stepNum: {
    fontSize:48, fontWeight:900, lineHeight:1,
    fontFamily:"'Space Grotesk',sans-serif",
    background:'linear-gradient(135deg, rgba(99,102,241,0.3), rgba(6,182,212,0.2))',
    WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
    backgroundClip:'text', marginBottom:16,
  },
  stepTitle: { fontSize:16, fontWeight:700, color:'var(--text)', marginBottom:8 },
  stepDesc:  { fontSize:13, color:'var(--text-sec)', lineHeight:1.7 },

  /* Testimonials */
  testimonialsGrid: {
    display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))', gap:20,
  },
  testimonialCard: {
    padding:'28px 24px',
    background:'var(--bg-card)', border:'1px solid var(--border)',
    borderRadius:16,
    color:'#f59e0b', fontSize:16,
  },
  testimonialText: {
    fontSize:14, color:'var(--text-sec)', lineHeight:1.75,
    marginBottom:20, fontStyle:'italic',
  },
  testimonialAuthor: {
    display:'flex', alignItems:'center', gap:12,
  },
  testimonialAvatar: {
    width:40, height:40, borderRadius:'50%', flexShrink:0,
    background:'linear-gradient(135deg, #6366f1, #06b6d4)',
    display:'flex', alignItems:'center', justifyContent:'center',
    fontWeight:800, fontSize:16, color:'#fff',
  },

  /* CTA Banner */
  ctaBanner: {
    position:'relative', zIndex:1,
    margin:'40px 24px', borderRadius:28,
    background:'linear-gradient(135deg, #1e1b4b 0%, #0f172a 50%, #0c1a2e 100%)',
    border:'1px solid rgba(99,102,241,0.3)',
    padding:'80px 32px', overflow:'hidden',
  },
  ctaBannerGlow: {
    position:'absolute', top:'-30%', left:'50%', transform:'translateX(-50%)',
    width:600, height:400, borderRadius:'50%',
    background:'radial-gradient(ellipse, rgba(99,102,241,0.2) 0%, transparent 70%)',
    pointerEvents:'none',
  },

  /* Footer */
  footer: {
    position:'relative', zIndex:1,
    borderTop:'1px solid var(--border)',
    background:'var(--bg-surface)',
    padding:'60px 24px 24px',
  },
  footerInner: {
    maxWidth:1200, margin:'0 auto',
    display:'grid', gridTemplateColumns:'1fr 2fr', gap:48, marginBottom:48,
    flexWrap:'wrap',
  },
  footerBrand: { maxWidth:260 },
  footerLinks: { display:'flex', gap:48, flexWrap:'wrap' },
  footerCol: { display:'flex', flexDirection:'column', gap:12 },
  footerColTitle: {
    fontSize:12, fontWeight:800, letterSpacing:'0.1em',
    textTransform:'uppercase', color:'var(--text-muted)', marginBottom:4,
  },
  footerLink: {
    fontSize:14, color:'var(--text-sec)', cursor:'pointer',
    transition:'color .15s', textDecoration:'none',
  },
  footerBottom: {
    maxWidth:1200, margin:'0 auto',
    paddingTop:24, borderTop:'1px solid var(--border)',
    display:'flex', justifyContent:'space-between', flexWrap:'wrap', gap:12,
    fontSize:12, color:'var(--text-muted)',
  },
};
