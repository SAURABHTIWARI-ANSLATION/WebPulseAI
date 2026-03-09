import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { ArrowRight, Play, Zap, ShieldCheck, Activity, Search, AlertTriangle, TrendingUp } from 'lucide-react';
import './landing.css';

const WORDS = ['Performance.', 'Security.', 'Visibility.', 'Velocity.'];

const HeroSection = () => {
    const { user } = useAuth();
    const [wi, setWi] = useState(0);
    const [txt, setTxt] = useState('');
    const [del, setDel] = useState(false);

    useEffect(() => {
        const w = WORDS[wi];
        let t;
        if (!del && txt === w) t = setTimeout(() => setDel(true), 2400);
        else if (del && txt === '') { setDel(false); setWi(p => (p + 1) % WORDS.length); }
        else t = setTimeout(() => setTxt(del ? w.slice(0, txt.length - 1) : w.slice(0, txt.length + 1)), del ? 35 : 80);
        return () => clearTimeout(t);
    }, [txt, del, wi]);

    return (
        <section className="lp-hero" id="hero">
            {/* Spotlight glow */}
            <div className="lp-hero__spotlight" />
            {/* Noise grain */}
            <div className="lp-hero__noise" />
            {/* Moving beam */}
            <div className="lp-hero__beam" />

            {/* Color orbs */}
            <div className="lp-hero__orb" style={{ width: 600, height: 600, top: '20%', left: '60%', background: 'rgba(139,92,246,0.06)' }} />
            <div className="lp-hero__orb" style={{ width: 400, height: 400, top: '60%', left: '15%', background: 'rgba(6,182,212,0.05)' }} />

            <div className="lp-hero__content">
                <div className="lp-pill" style={{ marginBottom: 28 }}>
                    <span className="lp-pill__dot" />
                    AI-Powered Web Intelligence
                </div>

                <h1>
                    Ship with total<br />
                    <span className="lp-gradient-text">{txt}</span>
                    <span className="lp-hero__cursor" style={{ height: 'clamp(32px, 5.5vw, 60px)' }}>&nbsp;</span>
                </h1>

                <p className="lp-hero__sub">
                    Continuously audit SEO rankings, track Core Web Vitals, and detect zero-day vulnerabilities — all from a single dashboard, powered&nbsp;by&nbsp;AI.
                </p>

                <div className="lp-hero__ctas">
                    <Link to={user ? '/dashboard' : '/login'} className="lp-cta-btn lp-cta-btn--fill">
                        {user ? 'Open Dashboard' : 'Start Free Scan'} <ArrowRight size={16} />
                    </Link>
                    <a href="#analytics" className="lp-cta-btn lp-cta-btn--outline">
                        <Play size={14} fill="currentColor" style={{ opacity: 0.6 }} /> See It In Action
                    </a>
                </div>

                {/* Product mockup — mini dashboard */}
                <div className="lp-mockup lp-float" style={{ maxWidth: 860, margin: '0 auto' }}>
                    <div className="lp-mockup__scanline" />
                    <div className="lp-mockup__bar">
                        <span className="lp-mockup__dot" style={{ background: '#ef4444' }} />
                        <span className="lp-mockup__dot" style={{ background: '#f59e0b' }} />
                        <span className="lp-mockup__dot" style={{ background: '#10b981' }} />
                        <span style={{ marginLeft: 12, fontSize: 12, color: '#4a4a6a', fontWeight: 600 }}>webpulse.ai/dashboard</span>
                    </div>
                    <div className="lp-mockup__body">
                        {/* Top row — 3 metric cards */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 18 }}>
                            {[
                                { icon: <TrendingUp size={16} />, label: 'SEO Score', val: '96/100', color: '#10b981', bg: 'rgba(16,185,129,0.08)' },
                                { icon: <Zap size={16} />, label: 'LCP', val: '0.8s', color: '#f59e0b', bg: 'rgba(245,158,11,0.08)' },
                                { icon: <ShieldCheck size={16} />, label: 'Security', val: 'A+', color: '#6366f1', bg: 'rgba(99,102,241,0.08)' },
                            ].map((m, i) => (
                                <div key={i} style={{
                                    padding: '18px 16px', borderRadius: 14,
                                    background: m.bg, border: `1px solid ${m.color}15`,
                                    display: 'flex', flexDirection: 'column', gap: 8,
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#6b6b8d', fontSize: 12, fontWeight: 600 }}>
                                        <span style={{ color: m.color }}>{m.icon}</span> {m.label}
                                    </div>
                                    <div style={{ fontSize: 26, fontWeight: 850, color: m.color, letterSpacing: '-0.03em' }}>{m.val}</div>
                                </div>
                            ))}
                        </div>
                        {/* Activity log */}
                        <div style={{ padding: '16px', borderRadius: 14, background: 'rgba(255,255,255,0.015)', border: '1px solid rgba(255,255,255,0.04)' }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: '#4a4a6a', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>Live Activity</div>
                            {[
                                { icon: <Search size={13} />, text: 'SEO audit completed — 14 issues resolved', time: '2m ago', color: '#10b981' },
                                { icon: <AlertTriangle size={13} />, text: 'CLS regression detected on /pricing page', time: '5m ago', color: '#f59e0b' },
                                { icon: <ShieldCheck size={13} />, text: 'Security headers validated — all passing', time: '12m ago', color: '#6366f1' },
                            ].map((l, i) => (
                                <div key={i} style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    padding: '10px 0',
                                    borderBottom: i < 2 ? '1px solid rgba(255,255,255,0.03)' : 'none',
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <span style={{ color: l.color }}>{l.icon}</span>
                                        <span style={{ fontSize: 13, color: '#8a8aac', fontWeight: 500 }}>{l.text}</span>
                                    </div>
                                    <span style={{ fontSize: 11, color: '#3e3e5a', fontWeight: 600, flexShrink: 0, marginLeft: 12 }}>{l.time}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Stats under mockup */}
                <div className="lp-stats" style={{ marginTop: 48 }}>
                    {[
                        { chip: '⚡ Blazing Fast', val: '< 500ms', sub: 'Avg. Scan Time', color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
                        { chip: '🛡️ Enterprise', val: '100%', sub: 'Zero-Day Coverage', color: '#6366f1', bg: 'rgba(99,102,241,0.1)' },
                        { chip: '📊 Scale', val: '10M+', sub: 'Scans Delivered', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
                    ].map((s, i) => (
                        <div key={i} className="lp-stat">
                            <span className="lp-stat__chip" style={{ color: s.color, background: s.bg }}>{s.chip}</span>
                            <span className="lp-stat__val">{s.val}</span>
                            <span className="lp-stat__sub">{s.sub}</span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
