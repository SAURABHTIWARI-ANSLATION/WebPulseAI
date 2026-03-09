import { useLocation } from 'react-router-dom';
import { Bell, Search, Zap } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const pageTitles = {
    '/dashboard': { title: 'Dashboard', sub: 'Overview of your monitored websites' },
    '/add-website': { title: 'Add Website', sub: 'Track a new website with WebPulse' },
    '/settings': { title: 'Settings', sub: 'Manage your account preferences' },
};

const Header = () => {
    const location = useLocation();
    const { user } = useAuth();

    const matched = Object.entries(pageTitles).find(([key]) =>
        location.pathname.startsWith(key)
    );
    const { title = 'WebPulse AI', sub = 'Analyze. Monitor. Improve.' } = matched?.[1] || {};

    return (
        <header style={{
            height: '64px',
            borderBottom: '1px solid var(--border)',
            background: 'rgba(10,10,15,0.8)',
            backdropFilter: 'blur(20px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
            position: 'sticky',
            top: 0,
            zIndex: 30,
        }}>
            {/* Page title */}
            <div>
                <h1 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{title}</h1>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>{sub}</p>
            </div>

            {/* Right: search + notif + status */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {/* Status badge */}
                <div style={{
                    display: 'flex', alignItems: 'center', gap: '6px',
                    padding: '5px 10px', borderRadius: '20px',
                    background: 'rgba(16, 185, 129, 0.1)',
                    border: '1px solid rgba(16, 185, 129, 0.3)',
                    fontSize: '12px', fontWeight: 500, color: '#10b981',
                }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', animation: 'pulse-glow 2s ease infinite' }} />
                    All Systems Operational
                </div>

                {/* Notification */}
                <button style={{
                    width: 36, height: 36, borderRadius: '8px',
                    background: 'var(--bg-card)', border: '1px solid var(--border)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', color: 'var(--text-secondary)',
                    position: 'relative',
                }}>
                    <Bell size={16} />
                    <span style={{
                        position: 'absolute', top: 7, right: 7,
                        width: 7, height: 7, borderRadius: '50%',
                        background: '#6366f1', border: '2px solid var(--bg-secondary)',
                    }} />
                </button>

                {/* Run Scan CTA */}
                <button style={{
                    display: 'flex', alignItems: 'center', gap: '6px',
                    padding: '8px 14px', borderRadius: '8px',
                    background: 'var(--gradient-primary)',
                    border: 'none', cursor: 'pointer',
                    fontSize: '13px', fontWeight: 600, color: 'white',
                    boxShadow: '0 0 20px rgba(99,102,241,0.3)',
                }}>
                    <Zap size={14} />
                    Run Scan
                </button>
            </div>
        </header>
    );
};

export default Header;
