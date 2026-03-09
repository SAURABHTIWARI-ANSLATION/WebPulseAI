import { useParams, Link } from 'react-router-dom';
import useScan from '../hooks/useScan';
import ScoreCircle from '../components/ui/ScoreCircle';
import SeverityBadge from '../components/ui/SeverityBadge';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import { SkeletonCard } from '../components/ui/LoadingSkeleton';
import { ArrowLeft, TrendingDown, TrendingUp } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const MetricCard = ({ label, value, unit, score, desc, good }) => (
    <div className="card" style={{ padding: 18, display: 'flex', gap: 14, alignItems: 'center' }}>
        <ScoreCircle score={score} size={64} strokeWidth={5} />
        <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 2 }}>
                <span style={{ fontSize: 20, fontWeight: 800, color: score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444' }}>
                    {value}{unit}
                </span>
                {score >= 80
                    ? <TrendingDown size={14} color="#10b981" />
                    : <TrendingUp size={14} color="#ef4444" />}
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 2 }}>{label}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                {desc} · Good: <span style={{ color: '#10b981' }}>{good}</span>
            </div>
        </div>
    </div>
);

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px' }}>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>{label}</p>
            {payload.map(p => (
                <p key={p.name} style={{ fontSize: 12, fontWeight: 600, color: p.color }}>{p.name}: {p.value}</p>
            ))}
        </div>
    );
};

const Performance = () => {
    const { websiteId } = useParams();
    const { scan, loading, error, refetch } = useScan(websiteId);

    if (loading && !scan) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} height={90} />)}
            </div>
        );
    }

    if (error) return <ErrorState message={error} onRetry={refetch} />;

    const metrics = scan?.performanceMetrics || {};
    const perfIssues = (scan?.issues || []).filter(i => i.category === 'Performance');
    const score = scan?.scores?.performance;

    if (!scan || scan.status !== 'completed') {
        return (
            <div className="fade-in">
                <EmptyState icon="performance" title="No performance data yet" description="Run a scan first to see performance metrics." ctaLabel="Add Website" ctaTo="/add-website" />
            </div>
        );
    }

    // Build chart from whatever data we have in metrics
    const avgLoad = metrics.avgLoadTimeMs || 0;
    const chartData = [
        { name: 'Load Time', value: parseFloat((avgLoad / 1000).toFixed(2)), unit: 's' },
        { name: 'Est. LCP', value: parseFloat((avgLoad * 0.8 / 1000).toFixed(2)), unit: 's' },
        { name: 'Est. FCP', value: parseFloat((avgLoad * 0.4 / 1000).toFixed(2)), unit: 's' },
    ];

    return (
        <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Link to={`/scan/${websiteId}`} style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
                    <ArrowLeft size={18} />
                </Link>
                <div>
                    <h2 style={{ fontWeight: 800, fontSize: 22, marginBottom: 2 }}>Performance Analytics</h2>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{scan?.url} · {metrics.totalPages || 0} pages analyzed</p>
                </div>
            </div>

            {/* Overall score */}
            <div className="card mobile-flex-wrap" style={{ padding: '18px 24px', display: 'flex', alignItems: 'center', gap: 20 }}>
                <ScoreCircle score={score} size={80} />
                <div>
                    <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 4 }}>Performance Score</div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                        Avg load: <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{(avgLoad / 1000).toFixed(2)}s</span>
                        {' · '}Avg page size: <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{metrics.avgBodySizeKB || 0} KB</span>
                        {' · '}Slow pages: <span style={{ color: (metrics.slowPages || 0) > 0 ? '#ef4444' : '#10b981', fontWeight: 600 }}>{metrics.slowPages || 0}</span>
                    </div>
                </div>
            </div>

            {/* Metric cards */}
            <div className="resp-grid-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
                <MetricCard
                    label="Avg Load Time" value={(avgLoad / 1000).toFixed(2)} unit="s"
                    score={avgLoad < 2000 ? 90 : avgLoad < 4000 ? 65 : 30}
                    desc="Time to load the full page" good="<2s"
                />
                <MetricCard
                    label="Est. LCP" value={(avgLoad * 0.8 / 1000).toFixed(2)} unit="s"
                    score={avgLoad * 0.8 < 2500 ? 88 : avgLoad * 0.8 < 4000 ? 60 : 30}
                    desc="Largest Contentful Paint" good="<2.5s"
                />
                <MetricCard
                    label="Avg Page Size" value={metrics.avgBodySizeKB || 0} unit=" KB"
                    score={metrics.avgBodySizeKB < 200 ? 90 : metrics.avgBodySizeKB < 500 ? 70 : 40}
                    desc="HTML response size" good="<500KB"
                />
                <MetricCard
                    label="Heavy Pages" value={metrics.heavyPages || 0} unit=""
                    score={metrics.heavyPages === 0 ? 100 : metrics.heavyPages < 3 ? 70 : 40}
                    desc="Pages over 500KB" good="0"
                />
            </div>

            {/* Chart */}
            <div className="card" style={{ padding: 20 }}>
                <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>Estimated Web Vitals</h3>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 18 }}>Derived from real crawl data (seconds — lower is better)</p>
                <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="perfGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                        <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} />
                        <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} />
                        <Tooltip content={<CustomTooltip />} />
                        <Area type="monotone" dataKey="value" stroke="#6366f1" fill="url(#perfGrad)" strokeWidth={2} name="Seconds" dot={{ fill: '#6366f1', r: 4 }} />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Issues from real scan */}
            {perfIssues.length > 0 && (
                <div className="card" style={{ padding: 20 }}>
                    <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>
                        Performance Issues <span style={{ fontSize: 12, fontWeight: 400, color: 'var(--text-muted)', marginLeft: 8 }}>{perfIssues.length} found</span>
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {perfIssues.map((issue, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 14px', borderRadius: 8, background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                                <SeverityBadge severity={issue.severity} />
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 3 }}>{issue.type}</div>
                                    <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{issue.description || issue.message}</div>
                                    {issue.recommendation && (
                                        <div style={{ fontSize: 11, color: '#6366f1', marginTop: 6, fontWeight: 600 }}>→ {issue.recommendation}</div>
                                    )}
                                </div>
                                {issue.value && <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', flexShrink: 0 }}>{issue.value}</span>}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Performance;
