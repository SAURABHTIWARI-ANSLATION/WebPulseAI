import { Activity, Twitter, Github, Linkedin, Mail } from 'lucide-react';
import './landing.css';

const COLS = {
    Product: ['Features', 'Integrations', 'Pricing', 'Changelog', 'API Docs'],
    Company: ['About', 'Careers', 'Blog', 'Contact'],
    Legal: ['Privacy', 'Terms', 'Security'],
};

const Footer = () => (
    <footer className="lp-footer">
        <div className="lp-footer__top-glow" />

        <div className="lp-footer__grid">
            {/* Brand */}
            <div style={{ flex: 1, maxWidth: 280 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 16 }}>
                    <span className="lp-nav__brand-icon" style={{ width: 30, height: 30, borderRadius: 8 }}>
                        <Activity size={14} color="#fff" />
                    </span>
                    <span style={{ fontWeight: 800, fontSize: 16, color: '#f0f0ff' }}>WebPulse</span>
                </div>
                <p style={{ fontSize: 13, color: '#6b6b8d', lineHeight: 1.65, marginBottom: 20 }}>
                    AI-powered SEO, performance, and security monitoring. Built for engineering teams who ship&nbsp;quality.
                </p>
                <div className="lp-footer__social">
                    {[Twitter, Github, Linkedin, Mail].map((Icon, i) => (
                        <a key={i} href="#" className="lp-footer__social-btn"><Icon size={15} /></a>
                    ))}
                </div>
            </div>

            {/* Link columns */}
            <div style={{ display: 'flex', gap: 48, flexWrap: 'wrap' }}>
                {Object.entries(COLS).map(([cat, links]) => (
                    <div key={cat} className="lp-footer__col">
                        <h4>{cat}</h4>
                        {links.map(l => <a key={l} href="#">{l}</a>)}
                    </div>
                ))}
            </div>
        </div>

        <div className="lp-footer__bar">
            <span>© {new Date().getFullYear()} WebPulse AI, Inc.</span>
            <div className="lp-footer__status">
                All systems operational <span className="lp-footer__status-dot" />
            </div>
        </div>
    </footer>
);

export default Footer;
