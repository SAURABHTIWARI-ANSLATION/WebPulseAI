import { useEffect, useRef } from 'react';
import Navbar from '../components/landing/Navbar';
import HeroSection from '../components/landing/HeroSection';
import FeaturesSection from '../components/landing/FeaturesSection';
import AnalyticsShowcase from '../components/landing/AnalyticsShowcase';
import SecurityShowcase from '../components/landing/SecurityShowcase';
import CTASection from '../components/landing/CTASection';
import Footer from '../components/landing/Footer';
import '../components/landing/landing.css';

const Landing = () => {
    const ref = useRef(null);

    useEffect(() => {
        const io = new IntersectionObserver(
            entries => entries.forEach(e => {
                if (e.isIntersecting) {
                    e.target.classList.add('visible');
                    io.unobserve(e.target);
                }
            }),
            { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
        );
        ref.current?.querySelectorAll('.lp-reveal').forEach(el => io.observe(el));
        return () => io.disconnect();
    }, []);

    return (
        <div ref={ref} className="lp" style={{ minHeight: '100vh', background: '#050510', color: '#f0f0ff', overflowX: 'hidden' }}>
            <Navbar />
            <HeroSection />

            {/* Trusted logos */}
            <section className="lp-trusted lp-reveal">
                <p className="lp-trusted__label">Trusted by engineering teams worldwide</p>
                <div className="lp-trusted__row">
                    {['Vercel', 'Stripe', 'Linear', 'Supabase', 'Framer', 'Raycast'].map(b => (
                        <span key={b} className="lp-trusted__logo">{b}</span>
                    ))}
                </div>
            </section>

            <FeaturesSection />
            <AnalyticsShowcase />
            <SecurityShowcase />
            <CTASection />
            <Footer />
        </div>
    );
};

export default Landing;
