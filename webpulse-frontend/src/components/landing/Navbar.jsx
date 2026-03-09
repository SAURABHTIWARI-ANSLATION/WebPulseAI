import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Menu, X, ArrowRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import './landing.css';

const NAV = ['Features', 'Analytics', 'Security', 'Pricing'];

const Navbar = () => {
    const { user } = useAuth();
    const [solid, setSolid] = useState(false);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const h = () => setSolid(window.scrollY > 30);
        window.addEventListener('scroll', h);
        return () => window.removeEventListener('scroll', h);
    }, []);

    return (
        <>
            <nav className={`lp-nav ${solid ? 'lp-nav--solid' : ''}`}>
                <Link to="/" className="lp-nav__brand">
                    <span className="lp-nav__brand-icon"><Activity size={17} color="#fff" /></span>
                    <span className="lp-nav__brand-name">WebPulse</span>
                </Link>

                <div className="lp-nav__links">
                    {NAV.map(n => (
                        <a key={n} href={`#${n.toLowerCase()}`} className="lp-nav__link">{n}</a>
                    ))}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {user ? (
                        <Link to="/dashboard" className="lp-nav__cta">Dashboard <ArrowRight size={14} /></Link>
                    ) : (
                        <>
                            <Link to="/login" className="lp-nav__link" style={{ color: '#b0b0d0' }}>Sign in</Link>
                            <Link to="/login" className="lp-nav__cta">Get Started <ArrowRight size={14} /></Link>
                        </>
                    )}
                    <button className="lp-menu-btn" onClick={() => setOpen(!open)}>
                        {open ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </nav>

            {open && (
                <div className="lp-mobile-menu">
                    {NAV.map(n => (
                        <a key={n} href={`#${n.toLowerCase()}`} onClick={() => setOpen(false)}>{n}</a>
                    ))}
                    <div style={{ height: 8 }} />
                    <Link to={user ? '/dashboard' : '/login'} className="lp-cta-btn lp-cta-btn--fill"
                        onClick={() => setOpen(false)} style={{ justifyContent: 'center' }}>
                        {user ? 'Dashboard' : 'Get Started Free'}
                    </Link>
                </div>
            )}
        </>
    );
};

export default Navbar;
