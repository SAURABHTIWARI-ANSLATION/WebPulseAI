import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useApp } from '../../contexts/AppContext';
import { useWorkspace } from '../../contexts/WorkspaceContext';
import {
    LayoutDashboard, Globe, PlusCircle, ChevronLeft, ChevronRight,
    Activity, LogOut, Settings, ChevronDown, ChevronUp, Users, Check
} from 'lucide-react';

const Sidebar = ({ collapsed, setCollapsed, setMobileOpen }) => {
    const { user, logout } = useAuth();
    const { websites, selectedWebsite, setSelectedWebsite } = useApp();
    const { workspaces, activeWorkspace, switchWorkspace, myRole } = useWorkspace();
    const navigate = useNavigate();
    const [sitesOpen, setSitesOpen] = useState(true);
    const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);

    const handleLogout = async () => {
        try { await logout(); navigate('/login'); } catch { }
    };

    const navBase = {
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '9px 10px', borderRadius: 8,
        textDecoration: 'none', whiteSpace: 'nowrap', overflow: 'hidden',
        fontWeight: 500, fontSize: 13,
        transition: 'all 0.15s ease', border: 'none', cursor: 'pointer',
        background: 'transparent', width: '100%', textAlign: 'left',
    };

    return (
        <aside style={{
            width: collapsed ? 68 : 240, minWidth: collapsed ? 68 : 240,
            background: 'var(--bg-secondary)',
            borderRight: '1px solid var(--border)',
            display: 'flex', flexDirection: 'column', height: '100vh',
            position: 'sticky', top: 0,
            transition: 'width 0.25s ease, min-width 0.25s ease',
            overflow: 'hidden', zIndex: 40,
        }}>
            {/* Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '18px 14px', borderBottom: '1px solid var(--border)', minHeight: 64 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, flexShrink: 0, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Activity size={17} color="white" />
                </div>
                {!collapsed && (
                    <span style={{ fontWeight: 800, fontSize: 17, whiteSpace: 'nowrap', background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        WebPulse
                    </span>
                )}
            </div>

            {/* Workspace Switcher */}
            {!collapsed && activeWorkspace && (
                <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border)', position: 'relative' }}>
                    <button
                        onClick={() => setWorkspaceMenuOpen(!workspaceMenuOpen)}
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', background: 'var(--bg-card)', border: '1px solid var(--border)', padding: '8px 10px', borderRadius: 8, cursor: 'pointer', transition: 'all 0.15s' }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden' }}>
                            <div style={{ width: 22, height: 22, borderRadius: 6, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <Users size={12} color="white" />
                            </div>
                            <div style={{ textAlign: 'left', overflow: 'hidden' }}>
                                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {activeWorkspace.name}
                                </div>
                                <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                                    {myRole}
                                </div>
                            </div>
                        </div>
                        <ChevronDown size={14} color="var(--text-muted)" style={{ transform: workspaceMenuOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                    </button>

                    {workspaceMenuOpen && (
                        <div style={{ position: 'absolute', top: '100%', left: 14, right: 14, marginTop: 4, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, padding: 6, zIndex: 50, boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2)' }}>
                            <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', padding: '4px 8px', marginBottom: 4 }}>Your Workspaces</div>
                            {workspaces.map(ws => (
                                <button
                                    key={ws.id}
                                    onClick={() => { switchWorkspace(ws); setWorkspaceMenuOpen(false); }}
                                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', padding: '8px', borderRadius: 6, border: 'none', background: ws.id === activeWorkspace.id ? 'rgba(99,102,241,0.1)' : 'transparent', cursor: 'pointer', textAlign: 'left' }}
                                >
                                    <span style={{ fontSize: 13, fontWeight: 500, color: ws.id === activeWorkspace.id ? '#6366f1' : 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {ws.name}
                                    </span>
                                    {ws.id === activeWorkspace.id && <Check size={14} color="#6366f1" />}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Nav */}
            <nav style={{ flex: 1, padding: '10px 8px', display: 'flex', flexDirection: 'column', gap: 1, overflowY: 'auto' }}>
                {/* Dashboard */}
                <NavLink to="/dashboard" title={collapsed ? 'Dashboard' : ''} onClick={() => setMobileOpen && setMobileOpen(false)} style={({ isActive }) => ({
                    ...navBase,
                    color: isActive ? 'white' : 'var(--text-secondary)',
                    background: isActive ? 'linear-gradient(135deg,rgba(99,102,241,0.18),rgba(139,92,246,0.18))' : 'transparent',
                    borderLeft: isActive ? '2px solid #6366f1' : '2px solid transparent',
                })}>
                    <LayoutDashboard size={17} style={{ flexShrink: 0 }} />
                    {!collapsed && 'Dashboard'}
                </NavLink>

                {/* Add Website */}
                <NavLink to="/add-website" title={collapsed ? 'Add Website' : ''} onClick={() => setMobileOpen && setMobileOpen(false)} style={({ isActive }) => ({
                    ...navBase,
                    color: isActive ? 'white' : 'var(--text-secondary)',
                    background: isActive ? 'linear-gradient(135deg,rgba(99,102,241,0.18),rgba(139,92,246,0.18))' : 'transparent',
                    borderLeft: isActive ? '2px solid #6366f1' : '2px solid transparent',
                })}>
                    <PlusCircle size={17} style={{ flexShrink: 0 }} />
                    {!collapsed && 'Add Website'}
                </NavLink>

                {/* Websites section */}
                {!collapsed && websites.length > 0 && (
                    <>
                        <button
                            onClick={() => setSitesOpen(o => !o)}
                            style={{ ...navBase, color: 'var(--text-muted)', fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', marginTop: 8, justifyContent: 'space-between' }}
                        >
                            <span>My Websites</span>
                            {sitesOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                        </button>

                        {sitesOpen && websites.map(site => (
                            <NavLink
                                key={site.id}
                                to={`/site/${site.id}`}
                                onClick={() => { setSelectedWebsite(site); if (setMobileOpen) setMobileOpen(false); }}
                                title={site.name}
                                style={({ isActive }) => ({
                                    ...navBase,
                                    color: isActive ? 'white' : 'var(--text-secondary)',
                                    background: isActive ? 'linear-gradient(135deg,rgba(99,102,241,0.18),rgba(139,92,246,0.18))' : 'transparent',
                                    borderLeft: isActive ? '2px solid #6366f1' : '2px solid transparent',
                                    paddingLeft: 14,
                                })}
                            >
                                <div style={{ width: 20, height: 20, borderRadius: 5, background: 'var(--bg-card)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    <Globe size={11} color="var(--text-muted)" />
                                </div>
                                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', fontSize: 12 }}>{site.name}</span>
                                {site.scores?.overall > 0 && (
                                    <span style={{ marginLeft: 'auto', fontSize: 10, fontWeight: 700, color: site.scores.overall >= 80 ? '#10b981' : site.scores.overall >= 60 ? '#f59e0b' : '#ef4444' }}>
                                        {site.scores.overall}
                                    </span>
                                )}
                            </NavLink>
                        ))}
                    </>
                )}

                {/* Collapsed: website dots */}
                {collapsed && websites.map(site => (
                    <NavLink key={site.id} to={`/site/${site.id}`} onClick={() => setMobileOpen && setMobileOpen(false)} title={site.name} style={({ isActive }) => ({
                        ...navBase, justifyContent: 'center', padding: '9px',
                        color: isActive ? 'white' : 'var(--text-secondary)',
                        background: isActive ? 'rgba(99,102,241,0.18)' : 'transparent',
                    })}>
                        <Globe size={16} style={{ flexShrink: 0 }} />
                    </NavLink>
                ))}

                {/* Divider */}
                <div style={{ flex: 1 }} />

                {/* Settings */}
                <NavLink to="/settings" title={collapsed ? 'Settings' : ''} onClick={() => setMobileOpen && setMobileOpen(false)} style={({ isActive }) => ({
                    ...navBase,
                    color: isActive ? 'white' : 'var(--text-secondary)',
                    background: isActive ? 'linear-gradient(135deg,rgba(99,102,241,0.18),rgba(139,92,246,0.18))' : 'transparent',
                    borderLeft: isActive ? '2px solid #6366f1' : '2px solid transparent',
                })}>
                    <Settings size={17} style={{ flexShrink: 0 }} />
                    {!collapsed && 'Settings'}
                </NavLink>
            </nav>

            {/* Footer: collapse + user */}
            <div style={{ padding: '10px 8px', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <button onClick={() => setCollapsed(!collapsed)} title={collapsed ? 'Expand' : 'Collapse'} style={{ ...navBase, color: 'var(--text-muted)' }}>
                    {collapsed ? <ChevronRight size={15} style={{ flexShrink: 0 }} /> : <><ChevronLeft size={15} /><span>Collapse</span></>}
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 4px' }}>
                    {user?.photoURL
                        ? <img src={user.photoURL} alt="" style={{ width: 30, height: 30, borderRadius: '50%', flexShrink: 0 }} />
                        : <div style={{ width: 30, height: 30, borderRadius: '50%', flexShrink: 0, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'white' }}>
                            {(user?.displayName?.[0] || user?.email?.[0] || 'U').toUpperCase()}
                        </div>
                    }
                    {!collapsed && (
                        <>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {user?.displayName || 'User'}
                                </div>
                                <div style={{ fontSize: 10, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {user?.email}
                                </div>
                            </div>
                            <button onClick={handleLogout} title="Logout" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4, borderRadius: 6, flexShrink: 0 }}>
                                <LogOut size={14} />
                            </button>
                        </>
                    )}
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
