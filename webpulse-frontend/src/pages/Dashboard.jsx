import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { useAuth } from '../contexts/AuthContext';
import scanService from '../services/scanService';
import ScoreCircle from '../components/ui/ScoreCircle';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import LiveScanTerminal from '../components/ui/LiveScanTerminal';
import { SkeletonCard, SkeletonTable } from '../components/ui/LoadingSkeleton';
import {
    Globe, PlusCircle, ArrowRight, Clock, CheckCircle2,
    XCircle, AlertTriangle, Activity, Zap, ShieldCheck, Search, Trash2, RefreshCw
} from 'lucide-react';
import {
    ResponsiveContainer, LineChart, Line, AreaChart, Area, XAxis, YAxis,
    Tooltip, CartesianGrid, PieChart, Pie, Cell
} from 'recharts';

const StatCard = ({ icon: Icon, label, value, sub, color, loading }) => (
    <div className="card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</div>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={14} color="white" />
            </div>
        </div>
        {loading
            ? <div className="skeleton" style={{ height: 32, width: '50%', borderRadius: 6 }} />
            : <div style={{ fontSize: 28, fontWeight: 800, lineHeight: 1, marginBottom: 4 }}>{value}</div>
        }
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{sub}</div>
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

const Dashboard = () => {
    const { websites, websitesLoading, loadWebsites, removeWebsite } = useApp();
    const { user } = useAuth();
    const [scansMap, setScansMap] = useState({});  // websiteId → latest scan
    const [allScans, setAllScans] = useState([]);  // Historical scans for charts
    const [scansLoading, setScansLoading] = useState(false);
    const [error, setError] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [startingScanId, setStartingScanId] = useState(null);
    const [activeTerminalScanId, setActiveTerminalScanId] = useState(null);
    const navigate = useNavigate();

    const handleScan = async (website) => {
        setStartingScanId(website.id);
        try {
            const scan = await scanService.create({ websiteId: website.id, url: website.url });
            setActiveTerminalScanId(scan.id); // Open the terminal immediately
        } catch (err) {
            setError(err.message || 'Failed to start scan');
        } finally {
            setStartingScanId(null);
        }
    };

    const handleDelete = async (website) => {
        if (!window.confirm(`Are you sure you want to delete ${website.url}?`)) return;
        setDeletingId(website.id);
        try {
            await removeWebsite(website.id);
            setScansMap(prev => {
                const newMap = { ...prev };
                delete newMap[website.id];
                return newMap;
            });
        } catch (err) {
            setError('Failed to delete website');
        } finally {
            setDeletingId(null);
        }
    };

    // Load latest scan per website
    useEffect(() => {
        if (!websites.length) return;
        setScansLoading(true);
        const promises = websites.map(w =>
            scanService.listByWebsite(w.id)
                .then(scans => ({ websiteId: w.id, scans: scans }))
                .catch(() => ({ websiteId: w.id, scans: [] }))
        );
        Promise.all(promises)
            .then(results => {
                const map = {};
                let combinedScans = [];
                results.forEach(r => {
                    map[r.websiteId] = r.scans[0] || null;
                    combinedScans = [...combinedScans, ...r.scans];
                });
                setScansMap(map);

                // Chronological sort for history charts
                combinedScans = combinedScans.filter(s => s.status === 'completed');
                combinedScans.sort((a, b) => new Date(a.completedAt) - new Date(b.completedAt));
                setAllScans(combinedScans);
            })
            .catch(e => setError(e.message))
            .finally(() => setScansLoading(false));
    }, [websites]);

    const loading = websitesLoading;

    // Aggregate stats from real data
    const totalIssues = Object.values(scansMap).reduce((s, sc) => s + (sc?.summary?.totalIssues || 0), 0);
    const avgScore = websites.length
        ? Math.round(Object.values(scansMap).reduce((s, sc) => s + (sc?.overallScore || 0), 0) / websites.length)
        : 0;

    // Build issue distribution from real scan data
    const issueBreakdown = (() => {
        const counts = { SEO: 0, Performance: 0, Security: 0 };
        Object.values(scansMap).forEach(sc => {
            (sc?.issues || []).forEach(iss => {
                if (counts[iss.category] !== undefined) counts[iss.category]++;
            });
        });
        return [
            { name: 'SEO', value: counts.SEO, color: '#6366f1' },
            { name: 'Performance', value: counts.Performance, color: '#f59e0b' },
            { name: 'Security', value: counts.Security, color: '#10b981' },
        ].filter(d => d.value > 0);
    })();

    if (error) return <ErrorState message={error} onRetry={loadWebsites} />;

    return (
        <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {activeTerminalScanId && (
                <LiveScanTerminal
                    scanId={activeTerminalScanId}
                    onClose={() => {
                        setActiveTerminalScanId(null);
                        loadWebsites(); // refresh stats
                    }}
                />
            )}

            {/* Welcome banner */}
            <div className="resp-flex-col" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                <div>
                    <h2 style={{ fontWeight: 800, fontSize: 22, marginBottom: 4 }}>
                        Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user?.displayName?.split(' ')[0] || 'there'} 👋
                    </h2>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                        {websites.length > 0
                            ? `Monitoring ${websites.length} website${websites.length > 1 ? 's' : ''} — here's your overview.`
                            : 'Add your first website to get started.'}
                    </p>
                </div>
                <Link to="/add-website" style={{
                    display: 'flex', alignItems: 'center', gap: 6, padding: '9px 16px',
                    borderRadius: 10, background: 'var(--gradient-primary)', textDecoration: 'none',
                    fontSize: 13, fontWeight: 600, color: 'white',
                    boxShadow: '0 4px 16px rgba(99,102,241,0.3)',
                }}>
                    <PlusCircle size={15} /> Add Website
                </Link>
            </div>

            {/* Stats */}
            <div className="resp-grid-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
                <StatCard icon={Globe} label="Websites" value={loading ? '—' : websites.length} sub="actively monitored" color="rgba(99,102,241,0.8)" loading={loading} />
                <StatCard icon={AlertTriangle} label="Total Issues" value={loading || scansLoading ? '—' : totalIssues} sub="across all sites" color="rgba(239,68,68,0.8)" loading={loading || scansLoading} />
                <StatCard icon={Activity} label="Avg Health Score" value={loading || scansLoading ? '—' : `${avgScore}/100`} sub="across all sites" color="rgba(16,185,129,0.8)" loading={loading || scansLoading} />
                <StatCard icon={Zap} label="Scans Run" value={loading || scansLoading ? '—' : Object.values(scansMap).filter(Boolean).length} sub="completed scans" color="rgba(245,158,11,0.8)" loading={loading || scansLoading} />
            </div>

            {/* No websites empty state */}
            {!loading && websites.length === 0 && (
                <div className="card" style={{ padding: 0 }}>
                    <EmptyState
                        icon="website"
                        title="No websites yet"
                        description="Add your first website and WebPulse AI will scan it for SEO issues, performance bottlenecks, and security vulnerabilities."
                        ctaLabel="Add Your First Website"
                        ctaTo="/add-website"
                    />
                </div>
            )}

            {/* Charts row — only if we have real scan data */}
            {!loading && websites.length > 0 && (
                <div className="resp-grid-1" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
                    {/* Historical Health Trend Chart */}
                    <div className="card" style={{ padding: 20 }}>
                        <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>Historical Scanner Performance</h3>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 18 }}>Overall Health Score & LCP metrics across time</p>
                        {scansLoading ? (
                            <div className="skeleton" style={{ height: 200, borderRadius: 8 }} />
                        ) : allScans.length === 0 ? (
                            <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                                Waiting for your first completed scan...
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height={200}>
                                <AreaChart data={allScans.map(s => {
                                    // Make date readable
                                    const date = new Date(s.completedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
                                    const lcpMs = s.performanceMetrics?.avgLCPMs || parseInt(s.performanceMetrics?.avgLoadTimeMs * 0.8) || 0;
                                    return {
                                        name: date,
                                        Health: s.overallScore || 0,
                                        // Map LCP to a 0-100 scale inverted just for chart visualization (optional), 
                                        // or just use two Y axes. Let's just plot LCP in seconds.
                                        LCP_Seconds: parseFloat((lcpMs / 1000).toFixed(2)),
                                    };
                                })}>
                                    <defs>
                                        <linearGradient id="colorHealth" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                        </linearGradient>
                                        <linearGradient id="colorLcp" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                                    <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} minTickGap={30} />

                                    <YAxis yAxisId="left" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                                    <YAxis yAxisId="right" orientation="right" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />

                                    <Tooltip content={<CustomTooltip />} />
                                    <Area yAxisId="left" type="monotone" dataKey="Health" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorHealth)" />
                                    <Area yAxisId="right" type="monotone" dataKey="LCP_Seconds" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#colorLcp)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        )}
                    </div>

                    {/* Issue distribution */}
                    <div className="card" style={{ padding: 20 }}>
                        <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>Issue Types</h3>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>Distribution across all sites</p>
                        {scansLoading ? (
                            <div className="skeleton" style={{ height: 160, borderRadius: 8 }} />
                        ) : issueBreakdown.length === 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 160, color: 'var(--text-muted)', fontSize: 13 }}>
                                <CheckCircle2 size={28} color="#10b981" style={{ marginBottom: 8 }} />
                                No issues found!
                            </div>
                        ) : (
                            <>
                                <ResponsiveContainer width="100%" height={140}>
                                    <PieChart>
                                        <Pie data={issueBreakdown} cx="50%" cy="50%" innerRadius={40} outerRadius={60} dataKey="value" stroke="none">
                                            {issueBreakdown.map((e, i) => <Cell key={i} fill={e.color} />)}
                                        </Pie>
                                        <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                                    {issueBreakdown.map(({ name, value, color }) => (
                                        <div key={name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)' }}>
                                                <div style={{ width: 8, height: 8, borderRadius: 2, background: color }} />{name}
                                            </div>
                                            <span style={{ fontSize: 12, fontWeight: 700 }}>{value}</span>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Websites table */}
            {!loading && websites.length > 0 && (
                <div className="card" style={{ padding: 20 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                        <h3 style={{ fontWeight: 700, fontSize: 15 }}>Your Websites</h3>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', minWidth: 600, borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                                    {['Website', 'Health', 'SEO', 'Performance', 'Security', 'Issues', 'Status', 'Action'].map(h => (
                                        <th key={h} style={{ textAlign: 'left', padding: '8px 12px', fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {websites.map(site => {
                                    const sc = scansMap[site.id];
                                    const hasResults = sc?.status === 'completed';
                                    return (
                                        <tr key={site.id}
                                            style={{ borderBottom: '1px solid rgba(42,42,58,0.4)', transition: 'background 0.15s' }}
                                            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'}
                                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                        >
                                            <td style={{ padding: '14px 12px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                    <div style={{ width: 28, height: 28, borderRadius: 6, background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        <Globe size={13} color="var(--text-muted)" />
                                                    </div>
                                                    <div>
                                                        <div style={{ fontWeight: 600, fontSize: 13 }}>{site.name}</div>
                                                        <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{site.url}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td style={{ padding: '14px 12px' }}>
                                                {scansLoading
                                                    ? <div className="skeleton" style={{ width: 44, height: 44, borderRadius: '50%' }} />
                                                    : <ScoreCircle score={hasResults ? sc.overallScore : null} size={44} />
                                                }
                                            </td>
                                            {['seo', 'performance', 'security'].map(key => (
                                                <td key={key} style={{ padding: '14px 12px', fontSize: 13, fontWeight: 700, color: key === 'seo' ? '#6366f1' : key === 'performance' ? '#f59e0b' : '#10b981' }}>
                                                    {scansLoading ? '—' : hasResults ? sc.scores?.[key] ?? '—' : '—'}
                                                </td>
                                            ))}
                                            <td style={{ padding: '14px 12px' }}>
                                                {hasResults
                                                    ? <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 10, background: (sc.summary?.totalIssues || 0) > 20 ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)', color: (sc.summary?.totalIssues || 0) > 20 ? '#ef4444' : '#f59e0b' }}>
                                                        {sc.summary?.totalIssues ?? 0} issues
                                                    </span>
                                                    : <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>—</span>
                                                }
                                            </td>
                                            <td style={{ padding: '14px 12px' }}>
                                                {!sc ? (
                                                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Not scanned</span>
                                                ) : sc.status === 'completed' ? (
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#10b981' }}>
                                                        <CheckCircle2 size={12} /> Done
                                                    </div>
                                                ) : sc.status === 'failed' ? (
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#ef4444' }}>
                                                        <XCircle size={12} /> Failed
                                                    </div>
                                                ) : (
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#f59e0b' }}>
                                                        <Zap size={12} /> {sc.status}
                                                    </div>
                                                )}
                                            </td>
                                            <td style={{ padding: '14px 12px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                    {sc && sc.status === 'completed' ? (
                                                        <Link to={`/scan/${sc.id}`} style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 12, color: '#6366f1', textDecoration: 'none', fontWeight: 600 }}>
                                                            View <ArrowRight size={12} />
                                                        </Link>
                                                    ) : startingScanId === site.id ? (
                                                        <span style={{ fontSize: 12, color: '#f59e0b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                                                            <RefreshCw size={12} style={{ animation: 'spin 1s linear infinite' }} /> Starting...
                                                        </span>
                                                    ) : sc && sc.status !== 'failed' ? (
                                                        <button onClick={() => setActiveTerminalScanId(sc.id)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 12, color: '#f59e0b', fontWeight: 600, padding: 0 }}>
                                                            View Progress
                                                        </button>
                                                    ) : (
                                                        <button onClick={() => handleScan(site)} disabled={startingScanId !== null} style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#10b981', fontWeight: 600, padding: 0 }}>
                                                            <Zap size={12} /> Scan Now
                                                        </button>
                                                    )}

                                                    <button
                                                        onClick={() => handleDelete(site)}
                                                        disabled={deletingId === site.id}
                                                        style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 4, display: 'flex', alignItems: 'center', color: deletingId === site.id ? 'var(--text-muted)' : '#ef4444', opacity: 0.8 }}
                                                        title="Delete website"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
