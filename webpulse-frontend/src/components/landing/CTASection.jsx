import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { ArrowRight, Sparkles } from 'lucide-react';
import './landing.css';

const CTASection = () => {
    const { user } = useAuth();

    return (
        <section className="lp-section">
            <hr className="lp-divider" style={{ position: 'absolute', top: 0, left: 0, right: 0 }} />

            <div className="lp-section__center">
                <div className="lp-cta-block lp-reveal">
                    {/* Animated gradient mesh bg */}
                    <div className="lp-cta-block__mesh" />
                    {/* Animated border */}
                    <div className="lp-cta-block__border" />

                    <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div className="lp-pill" style={{ marginBottom: 28 }}>
                            <Sparkles size={12} /> Ready to Ship?
                        </div>

                        <h2>
                            Start building with<br /><span className="lp-gradient-text">confidence today.</span>
                        </h2>
                        <p>
                            Join thousands of teams using WebPulse AI to ship secure, fast, and perfectly ranked web platforms — without the&nbsp;guesswork.
                        </p>

                        <Link to={user ? '/dashboard' : '/login'} className="lp-cta-btn lp-cta-btn--fill" style={{ fontSize: 17, padding: '18px 44px', position: 'relative', zIndex: 2 }}>
                            {user ? 'Open Dashboard' : 'Get Started Free'} <ArrowRight size={18} />
                        </Link>

                        <div style={{ fontSize: 13, color: '#4a4a6a', marginTop: 24, fontWeight: 600 }}>
                            No credit card · Instant setup · Free forever plan
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default CTASection;
