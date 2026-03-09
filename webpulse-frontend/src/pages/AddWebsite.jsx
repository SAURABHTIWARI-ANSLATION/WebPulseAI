import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import scanService from '../services/scanService';
import { Globe, Loader2, CheckCircle2, ArrowRight, Info, AlertCircle } from 'lucide-react';

const DEPTH_OPTIONS = [
    { label: 'Shallow', desc: '~10 pages', value: 'shallow' },
    { label: 'Standard', desc: '~50 pages', value: 'standard' },
    { label: 'Deep', desc: '200+ pages', value: 'deep' },
];

const AddWebsite = () => {
    const { addWebsite } = useApp();
    const navigate = useNavigate();
    const [url, setUrl] = useState('');
    const [name, setName] = useState('');
    const [depth, setDepth] = useState('standard');
    const [loading, setLoading] = useState(false);
    const [stage, setStage] = useState('idle'); // idle | adding | scanning | done
    const [error, setError] = useState('');

    const validateUrl = (val) => {
        try { new URL(val); return true; } catch { return false; }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const trimmedUrl = url.trim();
        const normalized = trimmedUrl.startsWith('http') ? trimmedUrl : `https://${trimmedUrl}`;

        if (!validateUrl(normalized)) {
            setError('Please enter a valid URL (e.g. https://example.com)');
            return;
        }

        setError('');
        setLoading(true);
        setStage('adding');

        try {
            // Step 1: Create website record
            const website = await addWebsite({ url: normalized, name: name.trim() || undefined });

            setStage('scanning');

            // Step 2: Kick off scan immediately
            const scan = await scanService.create({ websiteId: website.id, url: normalized });

            setStage('done');

            // Redirect to scan results page — useScan will poll automatically
            setTimeout(() => navigate(`/scan/${scan.id}`), 800);
        } catch (err) {
            setError(err.message || 'Failed to add website. Please try again.');
            setStage('idle');
            setLoading(false);
        }
    };

    const stageText = {
        idle: null,
        adding: 'Saving website...',
        scanning: 'Starting scan...',
        done: 'Redirecting to results...',
    };

    return (
        <div className="fade-in" style={{ maxWidth: 700 }}>
            <div style={{ marginBottom: 28 }}>
                <h2 style={{ fontWeight: 800, fontSize: 22, marginBottom: 6 }}>Add a Website</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                    WebPulse AI will crawl it, then analyze SEO, performance, and security — and give you actionable fixes.
                </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                {/* Form card */}
                <div className="card" style={{ padding: 28 }}>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                        {/* URL */}
                        <div>
                            <label style={{ display: 'block', marginBottom: 6, fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                Website URL *
                            </label>
                            <div style={{ position: 'relative' }}>
                                <Globe size={15} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                <input
                                    id="website-url"
                                    type="text"
                                    value={url}
                                    onChange={e => setUrl(e.target.value)}
                                    placeholder="https://example.com"
                                    disabled={loading}
                                    style={{
                                        width: '100%', padding: '10px 12px 10px 34px',
                                        background: 'var(--bg-secondary)', border: `1px solid ${error ? 'rgba(239,68,68,0.5)' : 'var(--border)'}`,
                                        borderRadius: 8, color: 'var(--text-primary)', fontSize: 14,
                                        outline: 'none', boxSizing: 'border-box',
                                        opacity: loading ? 0.6 : 1,
                                    }}
                                />
                            </div>
                        </div>

                        {/* Name */}
                        <div>
                            <label style={{ display: 'block', marginBottom: 6, fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                Display Name <span style={{ color: 'var(--text-muted)', textTransform: 'none', fontWeight: 400 }}>(optional)</span>
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                placeholder="My Company Blog"
                                disabled={loading}
                                style={{
                                    width: '100%', padding: '10px 12px',
                                    background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                                    borderRadius: 8, color: 'var(--text-primary)', fontSize: 14,
                                    outline: 'none', boxSizing: 'border-box', opacity: loading ? 0.6 : 1,
                                }}
                            />
                        </div>

                        {/* Crawl depth */}
                        <div>
                            <label style={{ display: 'block', marginBottom: 8, fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                Crawl Depth
                            </label>
                            <div style={{ display: 'flex', gap: 8 }}>
                                {DEPTH_OPTIONS.map(opt => (
                                    <button
                                        key={opt.value} type="button"
                                        onClick={() => !loading && setDepth(opt.value)}
                                        style={{
                                            flex: 1, padding: '9px 6px', borderRadius: 8, cursor: loading ? 'not-allowed' : 'pointer',
                                            border: `1px solid ${depth === opt.value ? '#6366f1' : 'var(--border)'}`,
                                            background: depth === opt.value ? 'rgba(99,102,241,0.1)' : 'var(--bg-secondary)',
                                            color: depth === opt.value ? '#6366f1' : 'var(--text-secondary)',
                                            fontSize: 12, fontWeight: 600, textAlign: 'center', transition: 'all 0.15s',
                                        }}
                                    >
                                        <div>{opt.label}</div>
                                        <div style={{ fontWeight: 400, opacity: 0.7, marginTop: 2 }}>{opt.desc}</div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Error */}
                        {error && (
                            <div style={{ display: 'flex', gap: 8, padding: '10px 14px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 8, fontSize: 13, color: '#ef4444', alignItems: 'center' }}>
                                <AlertCircle size={14} style={{ flexShrink: 0 }} /> {error}
                            </div>
                        )}

                        {/* Stage indicator */}
                        {loading && stageText[stage] && (
                            <div style={{ display: 'flex', gap: 8, padding: '10px 14px', background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.25)', borderRadius: 8, fontSize: 13, color: '#6366f1', alignItems: 'center' }}>
                                <Loader2 size={14} style={{ animation: 'spin 1s linear infinite', flexShrink: 0 }} />
                                {stageText[stage]}
                            </div>
                        )}

                        {/* Submit */}
                        <button
                            id="start-scan-btn"
                            type="submit"
                            disabled={loading}
                            style={{
                                width: '100%', padding: 13, borderRadius: 10,
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                                background: stage === 'done' ? 'rgba(16,185,129,0.2)' : loading ? 'rgba(99,102,241,0.5)' : 'var(--gradient-primary)',
                                border: stage === 'done' ? '1px solid #10b981' : 'none',
                                cursor: loading ? 'not-allowed' : 'pointer', fontSize: 14, fontWeight: 600,
                                color: stage === 'done' ? '#10b981' : 'white', transition: 'all 0.2s',
                            }}
                        >
                            {stage === 'done' ? <><CheckCircle2 size={16} /> Done!</> :
                                loading ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Working...</> :
                                    <><ArrowRight size={16} /> Start Analysis</>}
                        </button>
                    </form>
                </div>

                {/* Info panel */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div className="card" style={{ padding: 20 }}>
                        <h4 style={{ fontWeight: 700, fontSize: 14, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Info size={14} color="#6366f1" /> What gets analyzed
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {[
                                ['🔍', 'SEO Analysis', 'Titles, meta tags, headings, internal links, broken URLs'],
                                ['⚡', 'Performance', 'Load time, page weight, image optimization'],
                                ['🛡️', 'Security', 'HTTP headers, HTTPS, content security policy'],
                                ['🤖', 'AI Insights', 'Prioritized fixes with code examples'],
                            ].map(([emoji, title, desc]) => (
                                <div key={title} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                                    <span style={{ fontSize: 20, lineHeight: 1.3 }}>{emoji}</span>
                                    <div>
                                        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{title}</div>
                                        <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{desc}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="card" style={{ padding: 18 }}>
                        <h4 style={{ fontWeight: 700, fontSize: 13, marginBottom: 10 }}>Before you start</h4>
                        {['Ensure the URL is publicly accessible', 'Include the full https:// prefix', 'Scans typically take 2–5 minutes', 'You\'ll see live progress on the results page'].map((tip, i) => (
                            <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, fontSize: 12, color: 'var(--text-secondary)', alignItems: 'flex-start' }}>
                                <span style={{ color: '#6366f1', fontWeight: 700, flexShrink: 0 }}>{i + 1}.</span> {tip}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AddWebsite;
