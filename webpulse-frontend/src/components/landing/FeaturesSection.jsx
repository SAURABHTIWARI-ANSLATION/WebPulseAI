import FeatureCard from './FeatureCard';
import { Search, Zap, ShieldAlert, Code, Activity, ShieldCheck } from 'lucide-react';
import './landing.css';

const DATA = [
    { icon: Search, title: 'Deep SEO Crawler', description: 'Crawls canonicals, hreflang, OG, structured data, and semantic HTML — far beyond basic title-tag checks.', color: '#6366f1', delay: 0 },
    { icon: Zap, title: 'Core Web Vitals', description: 'Continuously tracks LCP, INP, and CLS. Get code-level fixes when scores drop below thresholds.', color: '#f59e0b', delay: 0.08 },
    { icon: ShieldAlert, title: 'Zero-Day Scanner', description: 'Checks security headers, TLS config, and CVE databases in real-time to keep your platform fortress-grade.', color: '#10b981', delay: 0.16 },
    { icon: Code, title: 'AI Code Fixes', description: "Generates exact React / HTML / Next.js code patches to resolve detected issues. Copy-paste and ship.", color: '#8b5cf6', delay: 0.24 },
    { icon: Activity, title: '24/7 Monitoring', description: 'Scans every 24 hours or on PR deployment. Regressions get caught before they reach production.', color: '#06b6d4', delay: 0.32 },
    { icon: ShieldCheck, title: 'Compliance Reports', description: 'Auto-generate SOC2 and infosec-ready reports for security headers, SSL, and vulnerability posture.', color: '#f43f5e', delay: 0.4 },
];

const FeaturesSection = () => (
    <section className="lp-section" id="features">
        <hr className="lp-divider" style={{ position: 'absolute', top: 0, left: 0, right: 0 }} />
        <div className="lp-section__center">
            <div className="lp-section__head lp-reveal">
                <div className="lp-pill"><Zap size={12} /> Platform</div>
                <h2>One platform.<br /><span className="lp-gradient-text">Every web signal.</span></h2>
                <p>Stop juggling Lighthouse, Ahrefs, and Snyk. WebPulse unifies SEO, performance, and security intelligence under one pane of glass.</p>
            </div>
            <div className="lp-fgrid">
                {DATA.map((d, i) => <FeatureCard key={i} {...d} />)}
            </div>
        </div>
    </section>
);

export default FeaturesSection;
