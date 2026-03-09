import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Activity, Globe, Shield, Zap, ArrowRight, Loader2 } from 'lucide-react';

const Feature = ({ icon: Icon, title, desc, color }) => (
    <div style={{
        display: 'flex', gap: '14px', padding: '16px',
        background: 'rgba(255,255,255,0.03)', borderRadius: '10px',
        border: '1px solid var(--border)',
    }}>
        <div style={{
            width: 36, height: 36, borderRadius: '8px', flexShrink: 0,
            background: color, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
            <Icon size={16} color="white" />
        </div>
        <div>
            <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '4px' }}>{title}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{desc}</div>
        </div>
    </div>
);

const Login = () => {
    const { signInWithGoogle } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleGoogleSignIn = async () => {
        setLoading(true);
        setError('');
        try {
            await signInWithGoogle();
        } catch (err) {
            setError('Sign-in failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'var(--bg-primary)', padding: '24px',
            backgroundImage: `
        radial-gradient(ellipse at 20% 50%, rgba(99,102,241,0.08) 0%, transparent 60%),
        radial-gradient(ellipse at 80% 20%, rgba(139,92,246,0.08) 0%, transparent 60%),
        radial-gradient(ellipse at 60% 80%, rgba(6,182,212,0.06) 0%, transparent 60%)
      `,
        }}>
            {/* Grid bg */}
            <div style={{
                position: 'fixed', inset: 0,
                backgroundImage: 'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
                backgroundSize: '40px 40px',
                opacity: 0.3,
                pointerEvents: 'none',
            }} />

            <div style={{ display: 'flex', gap: '48px', alignItems: 'center', maxWidth: '900px', width: '100%', position: 'relative' }}>
                {/* Left — branding */}
                <div style={{ flex: 1 }}>
                    {/* Logo */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
                        <div style={{
                            width: 48, height: 48, borderRadius: '14px',
                            background: 'var(--gradient-primary)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: '0 0 30px rgba(99,102,241,0.4)',
                        }}>
                            <Activity size={24} color="white" />
                        </div>
                        <div>
                            <div style={{ fontWeight: 800, fontSize: '22px', background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                WebPulse AI
                            </div>
                            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '-2px' }}>Website Intelligence Platform</div>
                        </div>
                    </div>

                    <h1 style={{ fontSize: '36px', fontWeight: 800, lineHeight: 1.2, marginBottom: '16px' }}>
                        Analyze. Monitor.<br />
                        <span style={{ background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Improve.</span>
                    </h1>
                    <p style={{ fontSize: '15px', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '32px', maxWidth: '380px' }}>
                        AI-powered website intelligence that detects SEO issues, performance bottlenecks, and security vulnerabilities — with actionable fixes.
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <Feature icon={Globe} title="SEO Analysis" desc="Detect missing tags, broken links, and structural issues" color="rgba(99,102,241,0.8)" />
                        <Feature icon={Zap} title="Performance Metrics" desc="LCP, FCP, TTI scores with Lighthouse integration" color="rgba(245,158,11,0.8)" />
                        <Feature icon={Shield} title="Security Scanner" desc="Headers, TLS, and vulnerability scanning" color="rgba(16,185,129,0.8)" />
                    </div>
                </div>

                {/* Right — login card */}
                <div style={{
                    background: 'var(--bg-card)', border: '1px solid var(--border)',
                    borderRadius: '20px', padding: '40px', width: '360px', flexShrink: 0,
                    boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
                }}>
                    <div style={{ marginBottom: '28px', textAlign: 'center' }}>
                        <h2 style={{ fontWeight: 700, fontSize: '22px', marginBottom: '8px' }}>Welcome back</h2>
                        <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Sign in to your WebPulse account</p>
                    </div>

                    {error && (
                        <div style={{
                            marginBottom: '16px', padding: '10px 14px',
                            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
                            borderRadius: '8px', fontSize: '13px', color: '#ef4444',
                        }}>
                            {error}
                        </div>
                    )}

                    <button
                        id="google-signin-btn"
                        onClick={handleGoogleSignIn}
                        disabled={loading}
                        style={{
                            width: '100%', padding: '13px', borderRadius: '10px',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                            background: loading ? 'rgba(99,102,241,0.5)' : 'var(--gradient-primary)',
                            border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
                            fontSize: '15px', fontWeight: 600, color: 'white',
                            transition: 'all 0.2s ease',
                            boxShadow: '0 4px 20px rgba(99,102,241,0.3)',
                            marginBottom: '16px',
                        }}
                    >
                        {loading ? (
                            <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                        ) : (
                            <svg width="18" height="18" viewBox="0 0 24 24">
                                <path fill="#fff" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                <path fill="rgba(255,255,255,0.8)" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="rgba(255,255,255,0.6)" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                <path fill="rgba(255,255,255,0.7)" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                            </svg>
                        )}
                        {loading ? 'Signing in…' : 'Continue with Google'}
                    </button>

                    <div style={{ textAlign: 'center' }}>
                        <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                            By continuing, you agree to our Terms of Service and Privacy Policy.
                            We never post without your permission.
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: '16px', marginTop: '24px', paddingTop: '24px', borderTop: '1px solid var(--border)' }}>
                        {[['10K+', 'Websites Analyzed'], ['99.9%', 'Uptime'], ['2M+', 'Issues Found']].map(([val, label]) => (
                            <div key={label} style={{ flex: 1, textAlign: 'center' }}>
                                <div style={{ fontWeight: 700, fontSize: '16px', background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{val}</div>
                                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>{label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
