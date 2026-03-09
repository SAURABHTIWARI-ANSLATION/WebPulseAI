const SEVERITY_STYLES = {
    critical: { bg: 'rgba(239,68,68,0.12)', color: '#ef4444', border: 'rgba(239,68,68,0.3)' },
    high: { bg: 'rgba(249,115,22,0.12)', color: '#f97316', border: 'rgba(249,115,22,0.3)' },
    medium: { bg: 'rgba(245,158,11,0.12)', color: '#f59e0b', border: 'rgba(245,158,11,0.3)' },
    low: { bg: 'rgba(16,185,129,0.12)', color: '#10b981', border: 'rgba(16,185,129,0.3)' },
    info: { bg: 'rgba(99,102,241,0.12)', color: '#6366f1', border: 'rgba(99,102,241,0.3)' },
    ok: { bg: 'rgba(16,185,129,0.12)', color: '#10b981', border: 'rgba(16,185,129,0.3)' },
};

const SeverityBadge = ({ severity = 'info', label }) => {
    const s = SEVERITY_STYLES[severity] || SEVERITY_STYLES.info;
    return (
        <span style={{
            fontSize: 10, fontWeight: 700,
            padding: '3px 8px', borderRadius: 10,
            textTransform: 'uppercase', letterSpacing: '0.04em',
            background: s.bg, color: s.color, border: `1px solid ${s.border}`,
            flexShrink: 0,
        }}>
            {label || severity}
        </span>
    );
};

export default SeverityBadge;
