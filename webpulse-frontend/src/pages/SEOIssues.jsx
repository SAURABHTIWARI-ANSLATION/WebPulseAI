import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import useIssues from '../hooks/useIssues';
import SeverityBadge from '../components/ui/SeverityBadge';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import { SkeletonIssueList } from '../components/ui/LoadingSkeleton';
import { Search, ChevronDown, ChevronUp, ExternalLink, CheckCircle2, ArrowLeft, Code } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low', 'info'];

const IssueRow = ({ issue }) => {
    const [expanded, setExpanded] = useState(false);
    const [fixed, setFixed] = useState(false);

    return (
        <div style={{ borderRadius: 8, border: `1px solid ${expanded ? 'var(--border-hover)' : 'var(--border)'}`, overflow: 'hidden', transition: 'border-color 0.2s' }}>
            {/* Header */}
            <div
                onClick={() => setExpanded(!expanded)}
                style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 16px', cursor: 'pointer', background: expanded ? 'var(--bg-card-hover)' : 'var(--bg-card)', transition: 'background 0.15s' }}
            >
                <SeverityBadge severity={issue.severity} />
                <span style={{ fontWeight: 600, fontSize: 13, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {issue.type || issue.name}
                </span>
                {issue.page && (
                    <code style={{ fontSize: 10, color: 'var(--text-muted)', background: 'var(--bg-secondary)', padding: '2px 7px', borderRadius: 4, maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {issue.page}
                    </code>
                )}
                {fixed && <CheckCircle2 size={14} color="#10b981" />}
                {expanded ? <ChevronUp size={14} color="var(--text-muted)" /> : <ChevronDown size={14} color="var(--text-muted)" />}
            </div>

            {/* Expanded content */}
            {expanded && (
                <div style={{ padding: 16, background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)' }}>
                    {/* Description */}
                    {(issue.message || issue.description) && (
                        <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: 14 }}>
                            {issue.message || issue.description}
                        </p>
                    )}

                    {/* Fix recommendation */}
                    {(issue.fix || issue.recommendation) && (
                        <div style={{ padding: 14, background: 'rgba(99,102,241,0.07)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 8, marginBottom: 14 }}>
                            <p style={{ fontSize: 11, fontWeight: 700, color: '#6366f1', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.04em' }}>💡 Recommended Fix</p>
                            <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.65 }}>{issue.fix || issue.recommendation}</p>
                        </div>
                    )}

                    {/* Code example */}
                    {issue.codeExample && (
                        <div style={{ background: '#0d0d14', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden', marginBottom: 14 }}>
                            <div style={{ padding: '8px 14px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 6 }}>
                                <Code size={12} color="var(--text-muted)" />
                                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>AI Code Patch</span>
                            </div>
                            <SyntaxHighlighter
                                language="javascript"
                                style={vscDarkPlus}
                                customStyle={{ margin: 0, padding: 14, fontSize: 12, background: 'transparent' }}
                                wrapLines={true}
                            >
                                {issue.codeExample}
                            </SyntaxHighlighter>
                        </div>
                    )}

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: 8 }}>
                        <button
                            onClick={e => { e.stopPropagation(); setFixed(!fixed); }}
                            style={{
                                display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px',
                                borderRadius: 7, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600,
                                background: fixed ? 'rgba(16,185,129,0.15)' : 'var(--gradient-primary)',
                                color: fixed ? '#10b981' : 'white', transition: 'all 0.2s',
                            }}
                        >
                            <CheckCircle2 size={13} /> {fixed ? 'Marked Fixed' : 'Mark as Fixed'}
                        </button>
                        {issue.page && (
                            <a href={issue.page} target="_blank" rel="noreferrer" style={{
                                display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px',
                                borderRadius: 7, border: '1px solid var(--border)',
                                fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)',
                                textDecoration: 'none', transition: 'all 0.15s',
                            }}>
                                <ExternalLink size={13} /> Open Page
                            </a>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

const SEOIssues = () => {
    const { websiteId } = useParams();
    const [severityFilter, setSeverityFilter] = useState('all');
    const [search, setSearch] = useState('');

    const { issues, loading, error } = useIssues(websiteId, { category: 'SEO' });

    const filtered = issues.filter(issue => {
        const matchSev = severityFilter === 'all' || issue.severity === severityFilter;
        const matchSearch = !search || (issue.type || '').toLowerCase().includes(search.toLowerCase()) || (issue.page || '').toLowerCase().includes(search.toLowerCase());
        return matchSev && matchSearch;
    });

    const sortedIssues = [...filtered].sort((a, b) =>
        SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity)
    );

    // Severity counts from real data
    const counts = issues.reduce((acc, i) => {
        acc[i.severity] = (acc[i.severity] || 0) + 1;
        return acc;
    }, {});

    return (
        <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Link to={`/scan/${websiteId}`} style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
                    <ArrowLeft size={18} />
                </Link>
                <div>
                    <h2 style={{ fontWeight: 800, fontSize: 22, marginBottom: 2 }}>SEO Issues</h2>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{loading ? 'Loading…' : `${issues.length} total issues found`}</p>
                </div>
            </div>

            {/* Severity filter chips */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {[['all', 'All', issues.length, '#6366f1'], ['critical', 'Critical', counts.critical || 0, '#ef4444'], ['high', 'High', counts.high || 0, '#f97316'], ['medium', 'Medium', counts.medium || 0, '#f59e0b'], ['low', 'Low', counts.low || 0, '#10b981']].map(([val, label, count, color]) => (
                    <button key={val} onClick={() => setSeverityFilter(val)} style={{
                        padding: '6px 13px', borderRadius: 20, cursor: 'pointer', fontSize: 12, fontWeight: 600,
                        border: `1px solid ${severityFilter === val ? color : 'var(--border)'}`,
                        background: severityFilter === val ? `${color}20` : 'transparent',
                        color: severityFilter === val ? color : 'var(--text-secondary)',
                        transition: 'all 0.15s',
                    }}>
                        {label} {!loading && <span style={{ fontWeight: 800 }}>{count}</span>}
                    </button>
                ))}
            </div>

            {/* Search */}
            <div style={{ position: 'relative', maxWidth: 360 }}>
                <Search size={14} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                    type="text" value={search} onChange={e => setSearch(e.target.value)}
                    placeholder="Search issues or URLs…"
                    style={{ width: '100%', padding: '9px 12px 9px 34px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
                />
            </div>

            {/* Content */}
            {loading ? (
                <SkeletonIssueList rows={6} />
            ) : error ? (
                <ErrorState message={error} />
            ) : sortedIssues.length === 0 ? (
                <div className="card" style={{ padding: 0 }}>
                    <EmptyState
                        icon="seo"
                        title={issues.length === 0 ? 'No SEO issues found!' : 'No results match your filters'}
                        description={issues.length === 0 ? 'Great job! This site has no detected SEO issues.' : 'Try changing the severity filter or clearing the search.'}
                    />
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {sortedIssues.map((issue, i) => (
                        <IssueRow key={`${issue.ruleId || issue.type}-${i}`} issue={issue} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default SEOIssues;
