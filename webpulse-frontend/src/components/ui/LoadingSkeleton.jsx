/** Shimmer skeleton placeholders for loading states */

export const SkeletonLine = ({ width = '100%', height = 14, className = '' }) => (
    <div
        className="skeleton"
        style={{
            width, height, borderRadius: 6,
            background: 'linear-gradient(90deg, var(--bg-card) 25%, var(--bg-card-hover) 50%, var(--bg-card) 75%)',
            backgroundSize: '200% 100%',
            animation: 'shimmer 1.5s infinite',
        }}
    />
);

export const SkeletonCard = ({ height = 120 }) => (
    <div className="card" style={{ padding: 20, height }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <SkeletonLine width="40%" height={12} />
            <SkeletonLine width="60%" height={28} />
            <SkeletonLine width="30%" height={10} />
        </div>
    </div>
);

export const SkeletonTable = ({ rows = 4 }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {Array.from({ length: rows }).map((_, i) => (
            <div key={i} style={{ display: 'flex', gap: 16, padding: '14px 0', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
                <SkeletonLine width={32} height={32} style={{ borderRadius: 8, flexShrink: 0 }} />
                <SkeletonLine width="25%" height={13} />
                <SkeletonLine width="8%" height={40} />
                <SkeletonLine width="6%" height={13} />
                <SkeletonLine width="6%" height={13} />
                <SkeletonLine width="6%" height={13} />
                <SkeletonLine width="10%" height={20} />
                <SkeletonLine width="8%" height={13} />
            </div>
        ))}
    </div>
);

export const SkeletonIssueList = ({ rows = 5 }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="card" style={{ padding: '14px 16px', display: 'flex', gap: 12, alignItems: 'center' }}>
                <SkeletonLine width={60} height={20} style={{ borderRadius: 10, flexShrink: 0 }} />
                <SkeletonLine width="45%" height={13} />
                <SkeletonLine width="20%" height={13} />
                <SkeletonLine width={40} height={20} style={{ borderRadius: 10 }} />
            </div>
        ))}
    </div>
);
