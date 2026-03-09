/** Reusable SVG score ring */
const ScoreCircle = ({ score, size = 80, strokeWidth = 6, label, color }) => {
    const r = (size / 2) - strokeWidth;
    const circ = 2 * Math.PI * r;
    const offset = circ - ((score ?? 0) / 100) * circ;
    const resolvedColor = color || (score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444');

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
                <circle
                    cx={size / 2} cy={size / 2} r={r}
                    fill="none" stroke="var(--border)" strokeWidth={strokeWidth}
                />
                <circle
                    cx={size / 2} cy={size / 2} r={r}
                    fill="none" stroke={resolvedColor} strokeWidth={strokeWidth}
                    strokeDasharray={circ} strokeDashoffset={offset}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 1s ease' }}
                />
                <text
                    x={size / 2} y={size / 2}
                    textAnchor="middle" dominantBaseline="middle"
                    fill="var(--text-primary)"
                    fontSize={size < 60 ? 12 : size < 80 ? 15 : 18}
                    fontWeight={700}
                    style={{ transform: `rotate(90deg)`, transformOrigin: `${size / 2}px ${size / 2}px` }}
                >
                    {score != null ? score : '–'}
                </text>
            </svg>
            {label && (
                <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</span>
            )}
        </div>
    );
};

export default ScoreCircle;
