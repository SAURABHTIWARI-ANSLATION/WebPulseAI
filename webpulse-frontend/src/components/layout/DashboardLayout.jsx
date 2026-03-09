import { useState } from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Bell, Zap, Menu } from 'lucide-react';

const PAGE_TITLES = {
    '/dashboard': 'Dashboard',
    '/add-website': 'Add Website',
    '/settings': 'Settings',
};

const Header = ({ onMenuClick }) => {
    const location = useLocation();
    const [notifOpen, setNotifOpen] = useState(false);

    const title = Object.entries(PAGE_TITLES).find(([k]) => location.pathname.startsWith(k))?.[1]
        || (location.pathname.startsWith('/scan/') ? 'Scan Results' : location.pathname.startsWith('/seo/') ? 'SEO Issues' : location.pathname.startsWith('/performance/') ? 'Performance' : location.pathname.startsWith('/security/') ? 'Security' : 'WebPulse');

    return (
        <header style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '0 24px', height: 60, minHeight: 60,
            borderBottom: '1px solid var(--border)', background: 'var(--bg-secondary)',
            position: 'sticky', top: 0, zIndex: 30,
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button
                    className="show-on-mobile"
                    onClick={onMenuClick}
                    style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', cursor: 'pointer', padding: 4 }}
                >
                    <Menu size={20} />
                </button>
                <h1 style={{ fontWeight: 700, fontSize: 17, color: 'var(--text-primary)' }}>
                    {title}
                </h1>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {/* Notifications */}
                <button
                    onClick={() => setNotifOpen(!notifOpen)}
                    style={{ width: 34, height: 34, borderRadius: 8, border: '1px solid var(--border)', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', position: 'relative' }}
                >
                    <Bell size={16} />
                </button>

                {/* Quick scan CTA */}
                <Link to="/add-website" style={{
                    display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px',
                    borderRadius: 8, background: 'var(--gradient-primary)', textDecoration: 'none',
                    fontSize: 12, fontWeight: 600, color: 'white',
                    boxShadow: '0 3px 12px rgba(99,102,241,0.3)',
                }}>
                    <Zap size={13} /> New Scan
                </Link>
            </div>
        </header>
    );
};

const DashboardLayout = () => {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
            <div className={`mobile-overlay ${mobileOpen ? 'open' : ''}`} onClick={() => setMobileOpen(false)} />
            <div className={`mobile-sidebar ${mobileOpen ? 'open' : ''}`}>
                <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} setMobileOpen={setMobileOpen} />
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <Header onMenuClick={() => setMobileOpen(true)} />
                <main style={{ flex: 1, padding: '24px', overflow: 'auto' }} className="resp-padding">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
