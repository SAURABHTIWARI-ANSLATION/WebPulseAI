import { useEffect, useState } from 'react';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';
import './landing.css';

const SCAN_LINES = [
    { prompt: '$', cmd: 'webpulse scan --headers --tls --cve', delay: 0 },
    { text: '↳ Scanning https://yoursite.com ...', type: 'muted', delay: 300 },
    { text: '✓ Content-Security-Policy', val: 'Configured', type: 'ok', delay: 700 },
    { text: '✓ Strict-Transport-Security', val: 'max-age=31536000', type: 'ok', delay: 1100 },
    { text: '✓ X-Frame-Options', val: 'DENY', type: 'ok', delay: 1500 },
    { text: '✓ X-Content-Type-Options', val: 'nosniff', type: 'ok', delay: 1900 },
    { text: '✓ TLS 1.3', val: 'Active', type: 'ok', delay: 2300 },
    { text: '⚠ Referrer-Policy', val: 'Missing — fix recommended', type: 'warn', delay: 2700 },
    { text: '', type: 'muted', delay: 3000 },
    { text: '✓ Scan complete — 7/8 headers passed. Score: 96/100', type: 'ok', delay: 3300 },
];

const SecurityShowcase = () => {
    const [visible, setVisible] = useState(0);

    useEffect(() => {
        const timers = SCAN_LINES.map((l, i) =>
            setTimeout(() => setVisible(i + 1), l.delay)
        );
        // loop
        const loop = setTimeout(() => setVisible(0), 5500);
        const restart = setTimeout(() => {
            SCAN_LINES.forEach((l, i) =>
                setTimeout(() => setVisible(i + 1), l.delay)
            );
        }, 5800);
        return () => { timers.forEach(clearTimeout); clearTimeout(loop); clearTimeout(restart); };
    }, [visible === 0]);

    return (
        <section className="lp-section" id="security">
            <hr className="lp-divider" style={{ position: 'absolute', top: 0, left: 0, right: 0 }} />
            <div className="lp-section__center">
                <div className="lp-showcase lp-showcase--flip lp-reveal">
                    {/* Text side */}
                    <div className="lp-showcase__info">
                        <div className="lp-pill lp-pill--green"><ShieldCheck size={12} /> Security</div>
                        <h2>Enterprise security,<br /><span className="lp-gradient-text--green">on autopilot.</span></h2>
                        <p>Missing security headers are the #1 vulnerability on the modern web. WebPulse audits HTTP response headers, SSL, and known CVEs every&nbsp;24&nbsp;hours.</p>

                        <div className="lp-checks">
                            {['Content-Security-Policy verification', 'HSTS & TLS 1.3 checks', 'Real-time CVE database scanning', 'Automated compliance reports'].map(t => (
                                <div key={t} className="lp-checks__item">
                                    <span className="lp-checks__dot" style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.15)' }}>
                                        <CheckCircle2 size={14} color="#10b981" />
                                    </span>
                                    {t}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Terminal */}
                    <div>
                        <div className="lp-terminal lp-float">
                            <div className="lp-terminal__bar">
                                <span className="lp-terminal__dot" style={{ background: '#ef4444' }} />
                                <span className="lp-terminal__dot" style={{ background: '#f59e0b' }} />
                                <span className="lp-terminal__dot" style={{ background: '#10b981' }} />
                                <span className="lp-terminal__bar-title">webpulse-cli — security scan</span>
                            </div>
                            <div className="lp-terminal__body">
                                {SCAN_LINES.slice(0, visible).map((l, i) => (
                                    <div key={i} className="lp-terminal__line" style={{ animationDelay: `${i * 0.05}s` }}>
                                        {l.prompt && <span className="lp-terminal__prompt">{l.prompt}</span>}
                                        {l.cmd && <span className="lp-terminal__cmd">{l.cmd}</span>}
                                        {l.text && <span className={`lp-terminal__${l.type}`}>{l.text}</span>}
                                        {l.val && <span className={`lp-terminal__${l.type === 'warn' ? 'warn' : 'muted'}`} style={{ marginLeft: 'auto' }}>{l.val}</span>}
                                    </div>
                                ))}
                                {visible < SCAN_LINES.length && (
                                    <div className="lp-terminal__line">
                                        <span className="lp-terminal__prompt" style={{ animation: 'lp-blink 0.8s step-end infinite' }}>▋</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default SecurityShowcase;
