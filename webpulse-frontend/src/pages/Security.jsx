import { useParams, Link } from 'react-router-dom';
import useScan from '../hooks/useScan';
import SeverityBadge from '../components/ui/SeverityBadge';
import ScoreCircle from '../components/ui/ScoreCircle';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import { SkeletonCard } from '../components/ui/LoadingSkeleton';
import { ArrowLeft, CheckCircle2, XCircle, AlertTriangle, Server, Lock, Globe } from 'lucide-react';

const STATUS_ICON = {
    present: <CheckCircle2 size={15} color="#10b981" />,
    missing: <XCircle size={15} color="#ef4444" />,
    weak: <AlertTriangle size={15} color="#f59e0b" />,
};

const CATEGORY_ICON = { 'HTTP Headers': Server, 'TLS / SSL': Lock, Vulnerabilities: Globe };

const Security = () => {
    const { websiteId } = useParams();
    const { scan, loading, error, refetch } = useScan(websiteId);

    if (loading && !scan) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} height={120} />)}
            </div>
        );
    }

    if (error) return <ErrorState message={error} onRetry={refetch} />;

    if (!scan || scan.status !== 'completed') {
        return (
            <div className="fade-in">
                <EmptyState icon="security" title="No security data yet" description="Run a scan first to see the security report." ctaLabel="Add Website" ctaTo="/add-website" />
            </div>
        );
    }

    const checks = scan.securityChecks || [];
    const secIssues = (scan.issues || []).filter(i => i.category === 'Security');
    const score = scan.scores?.security;

    const passed = checks.filter(c => c.status === 'present').length;
    const failed = checks.filter(c => c.status === 'missing').length;
    const warnings = checks.filter(c => c.status === 'weak').length;

    // Group checks by category heuristic
    const headerChecks = checks.filter(c => ['csp', 'hsts', 'xfo', 'xcto', 'rp', 'pp'].includes(c.id));
    const tlsChecks = checks.filter(c => ['https', 'tls'].includes(c.id));
    const otherChecks = checks.filter(c => !['csp', 'hsts', 'xfo', 'xcto', 'rp', 'pp', 'https', 'tls'].includes(c.id));

    const groups = [
        { title: 'HTTP Security Headers', icon: Server, items: headerChecks },
        { title: 'TLS / HTTPS', icon: Lock, items: tlsChecks },
        ...(otherChecks.length > 0 ? [{ title: 'Other Checks', icon: Globe, items: otherChecks }] : []),
    ].filter(g => g.items.length > 0);

    return (
        <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Link to={`/scan/${websiteId}`} style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
                    <ArrowLeft size={18} />
                </Link>
                <div>
                    <h2 style={{ fontWeight: 800, fontSize: 22, marginBottom: 2 }}>Security Report</h2>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{scan.url} · {checks.length} checks performed</p>
                </div>
            </div>

            {/* Summary cards */}
            <div className="resp-grid-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                {[
                    { label: 'Security Score', content: <ScoreCircle score={score} size={52} />, sub: null },
                    { label: 'Checks Passed', value: passed, color: '#10b981' },
                    { label: 'Warnings', value: warnings, color: '#f59e0b' },
                    { label: 'Failed', value: failed, color: '#ef4444' },
                ].map(({ label, value, content, color, sub }) => (
                    <div key={label} className="card" style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                        {content || (
                            <div style={{ fontSize: 28, fontWeight: 800, color }}>{value}</div>
                        )}
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center' }}>{label}</div>
                    </div>
                ))}
            </div>

            {/* Check groups from real data */}
            {groups.map(group => {
                const Icon = group.icon;
                return (
                    <div key={group.title} className="card" style={{ padding: 20 }}>
                        <h3 style={{ fontWeight: 700, fontSize: 14, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                            <Icon size={15} color="#6366f1" /> {group.title}
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {group.items.map(check => (
                                <div key={check.id} className="mobile-flex-wrap" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px', borderRadius: 8, background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                                    {STATUS_ICON[check.status] || STATUS_ICON.missing}
                                    <span style={{ fontWeight: 600, fontSize: 13, flex: '0 0 200px' }}>{check.name}</span>
                                    {check.value ? (
                                        <code style={{ fontSize: 11, color: 'var(--text-muted)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{check.value}</code>
                                    ) : (
                                        <span style={{ fontSize: 11, color: 'var(--text-muted)', flex: 1, fontStyle: 'italic' }}>{check.status === 'missing' ? 'Not set' : check.note || ''}</span>
                                    )}
                                    <SeverityBadge
                                        severity={check.status === 'present' ? 'ok' : check.status === 'weak' ? 'medium' : 'high'}
                                        label={check.status === 'present' ? 'Pass' : check.status === 'weak' ? 'Weak' : 'Fail'}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                );
            })}

            {/* Security issues from real scan */}
            {secIssues.length > 0 && (
                <div className="card" style={{ padding: 20 }}>
                    <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>
                        Security Issues <span style={{ fontSize: 12, fontWeight: 400, color: 'var(--text-muted)', marginLeft: 8 }}>{secIssues.length} found</span>
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {secIssues.map((issue, i) => (
                            <div key={i} style={{ display: 'flex', gap: 12, padding: '12px 14px', borderRadius: 8, background: 'var(--bg-secondary)', border: '1px solid var(--border)', alignItems: 'flex-start' }}>
                                <SeverityBadge severity={issue.severity} />
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 3 }}>{issue.name || issue.type}</div>
                                    <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{issue.description}</div>
                                    {issue.fix && <div style={{ fontSize: 11, color: '#6366f1', marginTop: 6, fontWeight: 600 }}>→ {issue.fix}</div>}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* All good state */}
            {checks.length > 0 && failed === 0 && warnings === 0 && (
                <div className="card" style={{ padding: 24, textAlign: 'center' }}>
                    <CheckCircle2 size={36} color="#10b981" style={{ margin: '0 auto 10px' }} />
                    <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4, color: '#10b981' }}>All security checks passed!</div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>This site has strong security headers and HTTPS configuration.</div>
                </div>
            )}
        </div>
    );
};

export default Security;
