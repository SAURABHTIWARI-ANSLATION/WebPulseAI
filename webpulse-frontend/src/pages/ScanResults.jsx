import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import useScan from '../hooks/useScan';
import scanService from '../services/scanService';
import ScoreCircle from '../components/ui/ScoreCircle';
import SeverityBadge from '../components/ui/SeverityBadge';
import ErrorState from '../components/ui/ErrorState';
import api from '../services/api';
import { Globe, RefreshCw, Clock, CheckCircle2, XCircle, Loader2, AlertTriangle, ArrowRight, Download } from 'lucide-react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts';

const SCAN_STAGES = {
    queued: { label: 'Queued', pct: 5, color: '#6366f1' },
    crawling: { label: 'Crawling pages…', pct: 30, color: '#f59e0b' },
    analyzing: { label: 'Analyzing content…', pct: 65, color: '#06b6d4' },
    generating_report: { label: 'Generating report…', pct: 90, color: '#8b5cf6' },
    completed: { label: 'Scan complete', pct: 100, color: '#10b981' },
    failed: { label: 'Scan failed', pct: 100, color: '#ef4444' },
};

const ScanProgress = ({ status }) => {
    const stage = SCAN_STAGES[status] || SCAN_STAGES.queued;
    return (
        <div className="card" style={{ padding: 32, textAlign: 'center' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: `${stage.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <Loader2 size={28} color={stage.color} style={{ animation: 'spin 1s linear infinite' }} />
            </div>
            <h3 style={{ fontWeight: 700, fontSize: 18, marginBottom: 8 }}>Scan in Progress</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 24 }}>{stage.label}</p>
            <div style={{ background: 'var(--bg-secondary)', borderRadius: 100, height: 6, overflow: 'hidden', maxWidth: 400, margin: '0 auto' }}>
                <div style={{
                    height: '100%', borderRadius: 100,
                    width: `${stage.pct}%`, background: stage.color,
                    transition: 'width 1s ease',
                }} />
            </div>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 10 }}>
                Auto-refreshing every 3 seconds…
            </p>
        </div>
    );
};

const ScanResults = () => {
    const { websiteId } = useParams();
    const navigate = useNavigate();
    const { scan, loading, error, isComplete, refetch } = useScan(websiteId);
    const [isRescanning, setIsRescanning] = useState(false);

    const handleRescan = async () => {
        if (!scan) return;
        try {
            setIsRescanning(true);
            const newScan = await scanService.create({ websiteId: scan.websiteId, url: scan.url });
            navigate(`/scan/${newScan.id}`);
        } catch (err) {
            console.error('Failed to start rescan:', err);
            setIsRescanning(false);
        }
    };

    if (loading && !scan) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="skeleton" style={{ height: 80, borderRadius: 12 }} />
                <div className="skeleton" style={{ height: 160, borderRadius: 12 }} />
                <div className="skeleton" style={{ height: 300, borderRadius: 12 }} />
            </div>
        );
    }

    if (error) {
        if (error === 'Scan not found') {
            return (
                <div className="card fade-in" style={{ padding: 48, textAlign: 'center', marginTop: 40, maxWidth: 500, margin: '40px auto' }}>
                    <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(239, 68, 68, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                        <XCircle size={32} color="#ef4444" />
                    </div>
                    <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>Scan Not Found</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 24, lineHeight: 1.5 }}>
                        This scan could not be found. It may have been deleted, or lost due to a server restart while running in memory.
                    </p>
                    <Link to="/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--bg-secondary)', border: '1px solid var(--border)', padding: '10px 20px', borderRadius: 8, color: 'var(--text-primary)', textDecoration: 'none', fontWeight: 600, transition: 'all 0.2s' }}>
                        Back to Dashboard
                    </Link>
                </div>
            );
        }
        return <ErrorState message={error} onRetry={refetch} />;
    }

    if (!scan) return null;

    // Scan still running
    if (!isComplete) return (
        <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontWeight: 800, fontSize: 20 }}>Scan Results</h2>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Globe size={12} /> {scan.url}
                </div>
            </div>
            <ScanProgress status={scan.status} />
        </div>
    );

    // Scan failed
    if (scan.status === 'failed') return (
        <ErrorState message={scan.error || 'The scan failed unexpectedly.'} onRetry={refetch} />
    );

    // Scan completed — show full results
    const radarData = [
        { subject: 'SEO', value: scan.scores?.seo || 0 },
        { subject: 'Performance', value: scan.scores?.performance || 0 },
        { subject: 'Security', value: scan.scores?.security || 0 },
    ];

    const allIssues = scan.issues || [];
    const criticalIssues = allIssues.filter(i => ['critical', 'high'].includes(i.severity)).slice(0, 6);

    return (
        <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Header */}
            <div className="card mobile-flex-wrap" style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ width: 42, height: 42, borderRadius: 10, background: 'var(--bg-secondary)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Globe size={20} color="#6366f1" />
                    </div>
                    <div>
                        <h2 style={{ fontWeight: 700, fontSize: 17, marginBottom: 2 }}>{scan.url}</h2>
                        <div style={{ display: 'flex', gap: 14, fontSize: 11, color: 'var(--text-muted)' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                                <Clock size={10} /> {scan.completedAt ? new Date(scan.completedAt).toLocaleString() : ''}
                            </span>
                            <span>{scan.pagesAnalyzed} pages scanned</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 3, color: '#10b981' }}>
                                <CheckCircle2 size={10} /> Complete
                            </span>
                        </div>
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <button
                        onClick={() => window.open(`${api.defaults.baseURL || 'http://localhost:5000/api'}/reports/${scan.id}/pdf`, '_blank')}
                        style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 8, background: 'var(--bg-card)', border: '1px solid var(--border)', cursor: 'pointer', fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', transition: 'all 0.15s' }}
                    >
                        <Download size={13} /> PDF Report
                    </button>
                    <button
                        onClick={handleRescan}
                        disabled={isRescanning}
                        style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 8, background: 'var(--gradient-primary)', border: 'none', cursor: isRescanning ? 'not-allowed' : 'pointer', fontSize: 12, fontWeight: 600, color: 'white', opacity: isRescanning ? 0.7 : 1 }}
                    >
                        <RefreshCw size={13} style={{ animation: isRescanning ? 'spin 1s linear infinite' : 'none' }} />
                        {isRescanning ? 'Starting...' : 'Re-scan'}
                    </button>
                </div>
            </div>

            {/* Score circles */}
            <div className="card" style={{ padding: '22px 28px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: 20 }}>
                    <ScoreCircle score={scan.overallScore} size={90} label="Overall" />
                    <ScoreCircle score={scan.scores?.seo} size={90} label="SEO" color="#6366f1" />
                    <ScoreCircle score={scan.scores?.performance} size={90} label="Performance" color="#f59e0b" />
                    <ScoreCircle score={scan.scores?.security} size={90} label="Security" color="#10b981" />
                </div>
            </div>

            {/* Quick stats + radar */}
            <div className="resp-grid-1" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                {/* Issue summary */}
                <div className="card" style={{ padding: 20 }}>
                    <h3 style={{ fontWeight: 700, fontSize: 14, marginBottom: 16 }}>Issue Summary</h3>
                    {[
                        { label: 'Critical', count: scan.summary?.critical || 0, color: '#ef4444' },
                        { label: 'High', count: scan.summary?.high || 0, color: '#f97316' },
                        { label: 'Medium', count: scan.summary?.medium || 0, color: '#f59e0b' },
                        { label: 'Low', count: scan.summary?.low || 0, color: '#10b981' },
                    ].map(({ label, count, color }) => (
                        <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: '1px solid var(--border)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <div style={{ width: 8, height: 8, borderRadius: 2, background: color }} />
                                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{label}</span>
                            </div>
                            <span style={{ fontSize: 15, fontWeight: 700, color }}>{count}</span>
                        </div>
                    ))}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', marginTop: 2 }}>
                        <span style={{ fontSize: 13, fontWeight: 700 }}>Total</span>
                        <span style={{ fontSize: 16, fontWeight: 800 }}>{scan.summary?.totalIssues || 0}</span>
                    </div>
                </div>

                {/* Radar */}
                <div className="card" style={{ padding: 20 }}>
                    <h3 style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Health Radar</h3>
                    <ResponsiveContainer width="100%" height={190}>
                        <RadarChart data={radarData}>
                            <PolarGrid stroke="var(--border)" />
                            <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                            <Radar name="Score" dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Critical issues */}
            {criticalIssues.length > 0 && (
                <div className="card" style={{ padding: 20 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                        <h3 style={{ fontWeight: 700, fontSize: 15 }}>Critical & High Issues</h3>
                        <Link to={`/seo/${websiteId}`} style={{ fontSize: 12, color: '#6366f1', textDecoration: 'none', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                            View all <ArrowRight size={12} />
                        </Link>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {criticalIssues.map((issue, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 14px', borderRadius: 8, background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                                <AlertTriangle size={15} color={issue.severity === 'critical' ? '#ef4444' : '#f97316'} style={{ flexShrink: 0, marginTop: 1 }} />
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 2 }}>{issue.type || issue.name}</div>
                                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{issue.message || issue.description}</div>
                                    {issue.page && <code style={{ fontSize: 10, color: 'var(--text-muted)', background: 'var(--bg-card)', padding: '1px 5px', borderRadius: 3, marginTop: 4, display: 'inline-block' }}>{issue.page}</code>}
                                </div>
                                <SeverityBadge severity={issue.severity} />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Nav to detail pages */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
                {[
                    { to: `/seo/${websiteId}`, label: 'SEO Issues', sub: `${(scan.issues || []).filter(i => i.category === 'SEO').length} issues`, color: '#6366f1' },
                    { to: `/performance/${websiteId}`, label: 'Performance', sub: `Load analysis`, color: '#f59e0b' },
                    { to: `/security/${websiteId}`, label: 'Security', sub: `${(scan.securityChecks || []).length} checks`, color: '#10b981' },
                ].map(({ to, label, sub, color }) => (
                    <Link key={to} to={to} style={{
                        textDecoration: 'none',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '14px 18px', borderRadius: 10, background: 'var(--bg-card)',
                        border: `1px solid var(--border)`, transition: 'all 0.15s',
                    }}
                        onMouseEnter={e => e.currentTarget.style.borderColor = color}
                        onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                    >
                        <div>
                            <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-primary)', marginBottom: 2 }}>{label}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{sub}</div>
                        </div>
                        <ArrowRight size={16} color={color} />
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default ScanResults;
