import { PlusCircle, Globe, Search, BarChart3, ShieldCheck, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

const ICONS = {
    website: Globe, seo: Search, performance: BarChart3, security: ShieldCheck, scan: Zap, default: Globe
};

const EmptyState = ({
    icon = 'default',
    title = 'Nothing here yet',
    description = '',
    ctaLabel,
    ctaTo,
    ctaOnClick,
}) => {
    const Icon = ICONS[icon] || ICONS.default;
    return (
        <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            padding: '60px 24px', textAlign: 'center', gap: 16,
            animation: 'fadeIn 0.4s ease',
        }}>
            <div style={{
                width: 72, height: 72, borderRadius: '20px',
                background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.15))',
                border: '1px solid rgba(99,102,241,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: 8,
            }}>
                <Icon size={28} color="#6366f1" />
            </div>
            <div>
                <h3 style={{ fontWeight: 700, fontSize: 18, color: 'var(--text-primary)', marginBottom: 8 }}>{title}</h3>
                {description && (
                    <p style={{ fontSize: 14, color: 'var(--text-muted)', maxWidth: 360, lineHeight: 1.6 }}>{description}</p>
                )}
            </div>
            {ctaLabel && (
                ctaTo ? (
                    <Link to={ctaTo} style={{
                        display: 'inline-flex', alignItems: 'center', gap: 6,
                        padding: '10px 20px', borderRadius: 10,
                        background: 'var(--gradient-primary)', textDecoration: 'none',
                        fontSize: 14, fontWeight: 600, color: 'white',
                        boxShadow: '0 4px 20px rgba(99,102,241,0.3)',
                        marginTop: 8,
                    }}>
                        <PlusCircle size={15} /> {ctaLabel}
                    </Link>
                ) : (
                    <button onClick={ctaOnClick} style={{
                        display: 'inline-flex', alignItems: 'center', gap: 6,
                        padding: '10px 20px', borderRadius: 10,
                        background: 'var(--gradient-primary)', border: 'none',
                        fontSize: 14, fontWeight: 600, color: 'white', cursor: 'pointer',
                        boxShadow: '0 4px 20px rgba(99,102,241,0.3)',
                        marginTop: 8,
                    }}>
                        <PlusCircle size={15} /> {ctaLabel}
                    </button>
                )
            )}
        </div>
    );
};

export default EmptyState;
