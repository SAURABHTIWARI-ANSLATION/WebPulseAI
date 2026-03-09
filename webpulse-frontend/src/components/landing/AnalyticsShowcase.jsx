import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Clock, BarChart2, CheckCircle2, Zap, TrendingUp } from 'lucide-react';
import './landing.css';

const chart = [
    { d: 'Mon', score: 62, lcp: 3.4 },
    { d: 'Tue', score: 68, lcp: 2.9 },
    { d: 'Wed', score: 76, lcp: 2.2 },
    { d: 'Thu', score: 83, lcp: 1.6 },
    { d: 'Fri', score: 89, lcp: 1.1 },
    { d: 'Sat', score: 94, lcp: 0.9 },
    { d: 'Sun', score: 98, lcp: 0.7 },
];

const AnalyticsShowcase = () => (
    <section className="lp-section" id="analytics">
        <hr className="lp-divider" style={{ position: 'absolute', top: 0, left: 0, right: 0 }} />
        <div className="lp-section__center">
            <div className="lp-showcase lp-reveal">
                {/* Left — text */}
                <div className="lp-showcase__info">
                    <div className="lp-pill lp-pill--green"><Activity size={12} /> Analytics</div>
                    <h2>Watch your scores<br /><span className="lp-gradient-text--green">climb in real-time.</span></h2>
                    <p>WebPulse tracks health scores, load times, and SEO rankings continuously, so you know exactly when and where regressions happen.</p>

                    {/* Mini metric cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 28 }}>
                        {[
                            { l: 'Avg LCP', v: '0.7s', c: '#f59e0b' },
                            { l: 'SEO Score', v: '98', c: '#10b981' },
                            { l: 'Uptime', v: '99.99%', c: '#6366f1' },
                            { l: 'Issues Fixed', v: '347', c: '#f43f5e' },
                        ].map(m => (
                            <div key={m.l} style={{
                                padding: '14px 16px', borderRadius: 14,
                                background: `${m.c}08`, border: `1px solid ${m.c}12`,
                            }}>
                                <div style={{ fontSize: 10, fontWeight: 700, color: '#4a4a6a', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{m.l}</div>
                                <div style={{ fontSize: 22, fontWeight: 850, color: m.c, letterSpacing: '-0.02em' }}>{m.v}</div>
                            </div>
                        ))}
                    </div>

                    <div className="lp-checks">
                        {[
                            { icon: Clock, t: 'Auto-scan every 24 hours' },
                            { icon: BarChart2, t: 'Compare across releases' },
                            { icon: CheckCircle2, t: 'Slack & email alerts' },
                        ].map((c, i) => (
                            <div key={i} className="lp-checks__item">
                                <span className="lp-checks__dot" style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.15)' }}>
                                    <c.icon size={15} color="#10b981" />
                                </span>
                                {c.t}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right — chart */}
                <div>
                    <div className="lp-mockup lp-float">
                        <div className="lp-mockup__bar">
                            <span className="lp-mockup__dot" style={{ background: '#ef4444' }} />
                            <span className="lp-mockup__dot" style={{ background: '#f59e0b' }} />
                            <span className="lp-mockup__dot" style={{ background: '#10b981' }} />
                            <span style={{ marginLeft: 12, fontSize: 12, color: '#4a4a6a', fontWeight: 600 }}>health-dashboard</span>
                        </div>
                        <div className="lp-mockup__body">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20 }}>
                                <div>
                                    <div style={{ fontSize: 16, fontWeight: 750, color: '#f0f0ff' }}>Health Score</div>
                                    <div style={{ fontSize: 12.5, color: '#4a4a6a' }}>Last 7 days</div>
                                </div>
                                <div style={{ padding: '4px 12px', borderRadius: 8, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.12)', color: '#10b981', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5 }}>
                                    <TrendingUp size={13} /> +36 pts
                                </div>
                            </div>
                            <div style={{ height: 220 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={chart} margin={{ top: 5, right: 0, left: -24, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="gH" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                            </linearGradient>
                                            <linearGradient id="gL" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2} />
                                                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                                        <XAxis dataKey="d" stroke="none" tick={{ fill: '#4a4a6a', fontSize: 11 }} dy={8} />
                                        <YAxis stroke="none" tick={{ fill: '#4a4a6a', fontSize: 11 }} />
                                        <Tooltip contentStyle={{ background: 'rgba(5,5,16,0.95)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, fontSize: 13 }} />
                                        <Area type="monotone" dataKey="score" stroke="#10b981" strokeWidth={2.5} fill="url(#gH)" name="Health" />
                                        <Area type="monotone" dataKey="lcp" stroke="#f59e0b" strokeWidth={2} fill="url(#gL)" name="LCP (s)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
);

export default AnalyticsShowcase;
