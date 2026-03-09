import { AlertOctagon, RefreshCw } from 'lucide-react';

const ErrorState = ({ message = 'Something went wrong', onRetry }) => (
    <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '48px 24px', textAlign: 'center', gap: 12,
    }}>
        <div style={{
            width: 60, height: 60, borderRadius: '50%',
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
            <AlertOctagon size={24} color="#ef4444" />
        </div>
        <div>
            <h3 style={{ fontWeight: 700, fontSize: 16, color: 'var(--text-primary)', marginBottom: 6 }}>Failed to Load</h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', maxWidth: 320 }}>{message}</p>
        </div>
        {onRetry && (
            <button onClick={onRetry} style={{
                display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px',
                borderRadius: 8, border: '1px solid var(--border)',
                background: 'transparent', cursor: 'pointer', fontSize: 13,
                fontWeight: 600, color: 'var(--text-secondary)', marginTop: 4,
            }}>
                <RefreshCw size={14} /> Retry
            </button>
        )}
    </div>
);

export default ErrorState;
