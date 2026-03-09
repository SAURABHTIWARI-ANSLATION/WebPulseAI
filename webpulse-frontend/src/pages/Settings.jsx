import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User, Mail, Bell, Key, Save, CheckCircle2, Copy } from 'lucide-react';

const Settings = () => {
    const { user } = useAuth();
    const [saved, setSaved] = useState(false);
    const [copied, setCopied] = useState(false);
    const [displayName, setDisplayName] = useState(user?.displayName || '');
    const [notifs, setNotifs] = useState(() => {
        try { return JSON.parse(localStorage.getItem('wp_notifs') || '{"scan":true,"weekly":false,"security":true}'); } catch { return { scan: true, weekly: false, security: true }; }
    });

    const handleSave = () => {
        localStorage.setItem('wp_notifs', JSON.stringify(notifs));
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
    };

    const copyApiKey = () => {
        const demoKey = `wpk_${user?.uid?.slice(0, 12) || 'demo000000000'}`;
        navigator.clipboard.writeText(demoKey).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    return (
        <div className="fade-in" style={{ maxWidth: 680, display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
                <h2 style={{ fontWeight: 800, fontSize: 22, marginBottom: 4 }}>Settings</h2>
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Manage your account preferences.</p>
            </div>

            {/* Profile */}
            <div className="card" style={{ padding: 24 }}>
                <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <User size={15} color="#6366f1" /> Profile
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
                    {user?.photoURL
                        ? <img src={user.photoURL} alt="" style={{ width: 56, height: 56, borderRadius: '50%' }} />
                        : <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 800, color: 'white' }}>
                            {(user?.displayName?.[0] || user?.email?.[0] || 'U').toUpperCase()}
                        </div>
                    }
                    <div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>{user?.displayName || 'User'}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Mail size={10} /> {user?.email}
                        </div>
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: 5, fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Display Name</label>
                        <input
                            value={displayName}
                            onChange={e => setDisplayName(e.target.value)}
                            placeholder={user?.displayName || 'Your name'}
                            style={{ width: '100%', padding: '9px 12px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: 5, fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Email</label>
                        <input readOnly value={user?.email || ''} style={{ width: '100%', padding: '9px 12px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-muted)', fontSize: 13, outline: 'none', boxSizing: 'border-box', cursor: 'not-allowed' }} />
                        <p style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>Email is managed by Google Sign-In</p>
                    </div>
                </div>
            </div>

            {/* Notifications */}
            <div className="card" style={{ padding: 24 }}>
                <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Bell size={15} color="#6366f1" /> Notifications
                </h3>
                {[
                    { key: 'scan', label: 'Scan Completed', desc: 'Notify when a scan finishes' },
                    { key: 'security', label: 'Security Alerts', desc: 'Notify on new critical security issues' },
                    { key: 'weekly', label: 'Weekly Digest', desc: 'Weekly summary of all sites' },
                ].map(({ key, label, desc }) => (
                    <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                        <div>
                            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{label}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{desc}</div>
                        </div>
                        <button
                            onClick={() => setNotifs(n => ({ ...n, [key]: !n[key] }))}
                            style={{
                                width: 42, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer',
                                background: notifs[key] ? 'var(--gradient-primary)' : 'var(--border)',
                                transition: 'all 0.2s', position: 'relative',
                            }}
                            aria-label={label}
                        >
                            <div style={{
                                width: 18, height: 18, borderRadius: '50%', background: 'white',
                                position: 'absolute', top: 3, transition: 'left 0.2s',
                                left: notifs[key] ? 21 : 3,
                                boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                            }} />
                        </button>
                    </div>
                ))}
            </div>

            {/* API Key */}
            <div className="card" style={{ padding: 24 }}>
                <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Key size={15} color="#6366f1" /> API Access
                </h3>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 14 }}>
                    Use this key to access the WebPulse API programmatically.
                </p>
                <div style={{ display: 'flex', gap: 8 }}>
                    <code style={{ flex: 1, padding: '9px 14px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        wpk_{user?.uid?.slice(0, 12) || 'demo000000000'}…
                    </code>
                    <button onClick={copyApiKey} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'transparent', cursor: 'pointer', fontSize: 12, fontWeight: 600, color: copied ? '#10b981' : 'var(--text-secondary)', transition: 'all 0.2s' }}>
                        {copied ? <CheckCircle2 size={13} /> : <Copy size={13} />} {copied ? 'Copied!' : 'Copy'}
                    </button>
                </div>
            </div>

            {/* Save */}
            <button onClick={handleSave} style={{
                alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 8,
                padding: '11px 22px', borderRadius: 10, cursor: 'pointer',
                background: saved ? 'rgba(16,185,129,0.15)' : 'var(--gradient-primary)',
                color: saved ? '#10b981' : 'white', fontSize: 14, fontWeight: 600,
                border: saved ? '1px solid #10b981' : 'none',
                boxShadow: saved ? 'none' : '0 4px 20px rgba(99,102,241,0.3)',
                transition: 'all 0.25s',
            }}>
                {saved ? <><CheckCircle2 size={16} /> Saved!</> : <><Save size={16} /> Save Preferences</>}
            </button>
        </div>
    );
};

export default Settings;
