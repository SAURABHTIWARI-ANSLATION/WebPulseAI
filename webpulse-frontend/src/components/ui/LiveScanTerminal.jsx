import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Terminal, Loader2, ArrowRight } from 'lucide-react';
import api from '../../services/api';

const LiveScanTerminal = ({ scanId, onClose }) => {
    const [logs, setLogs] = useState([]);
    const [status, setStatus] = useState('connecting'); // connecting, scanning, complete, error
    const [finalScore, setFinalScore] = useState(null);
    const bottomRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (!scanId) return;

        // Reset state
        setLogs([{ type: 'system', text: 'Initializing secure connection...', val: '', msgType: 'muted' }]);
        setStatus('connecting');

        // Connect to SSE stream
        const url = `${api.defaults.baseURL || 'http://localhost:5000/api'}/scans/${scanId}/stream`;
        const eventSource = new EventSource(url);

        eventSource.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);

                if (data.type === 'connected') {
                    setStatus('scanning');
                    setLogs(prev => [...prev, { type: 'system', text: 'Connection established. Handshake OK.', val: '', msgType: 'ok' }]);
                } else if (data.type === 'progress') {
                    setLogs(prev => [...prev, data]);
                } else if (data.type === 'complete') {
                    setStatus('complete');
                    eventSource.close();
                } else if (data.type === 'error') {
                    setStatus('error');
                    eventSource.close();
                }
            } catch (err) {
                console.error('Failed to parse SSE data', err);
            }
        };

        eventSource.onerror = (err) => {
            console.error('SSE Error:', err);
            setStatus('error');
            setLogs(prev => [...prev, { type: 'system', text: 'Connection lost or scan failed.', val: '', msgType: 'warn' }]);
            eventSource.close();
        };

        return () => {
            eventSource.close();
        };
    }, [scanId]);

    // Auto-scroll to bottom of terminal
    useEffect(() => {
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [logs]);

    const handleViewReport = () => {
        navigate(`/scan/${scanId}`);
    };

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'rgba(9, 9, 11, 0.8)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 20
        }}>
            <div style={{
                width: '100%', maxWidth: 700,
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 12,
                overflow: 'hidden',
                boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
                display: 'flex', flexDirection: 'column'
            }}>
                {/* Terminal Header */}
                <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '12px 16px', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Terminal size={14} color="var(--text-muted)" />
                        <span style={{ fontSize: 12, fontWeight: 600, fontFamily: 'monospace', color: 'var(--text-secondary)' }}>
                            system@webpulse:~ $ scan --target {scanId.split('-')[0]}
                        </span>
                    </div>
                    <button onClick={onClose} style={{
                        background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4
                    }}>
                        <X size={16} />
                    </button>
                </div>

                {/* Terminal Body */}
                <div style={{
                    padding: 24, height: 400, overflowY: 'auto',
                    fontFamily: '"Geist Mono", "JetBrains Mono", monospace', fontSize: 13,
                    display: 'flex', flexDirection: 'column', gap: 8
                }}>
                    {logs.map((log, i) => (
                        <div key={i} style={{ display: 'flex', gap: 12, lineHeight: 1.5 }}>
                            <span style={{ color: 'var(--text-muted)', userSelect: 'none' }}>{'>'}</span>
                            <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                                <span style={{
                                    color: log.msgType === 'ok' ? '#10b981' : log.msgType === 'warn' ? '#f59e0b' : 'var(--text-secondary)'
                                }}>
                                    {log.text}
                                </span>
                                {log.val && (
                                    <span style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 2 }}>{log.val}</span>
                                )}
                            </div>
                        </div>
                    ))}

                    {status === 'scanning' && (
                        <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                            <span style={{ color: 'var(--text-muted)' }}>{'>'}</span>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#6366f1' }}>
                                <Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} /> Processing...
                            </span>
                        </div>
                    )}
                    <div ref={bottomRef} />
                </div>

                {/* Terminal Footer */}
                {status === 'complete' && (
                    <div style={{
                        padding: '16px 24px', background: 'rgba(16, 185, 129, 0.05)', borderTop: '1px solid rgba(16, 185, 129, 0.2)',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#10b981', fontSize: 13, fontWeight: 600 }}>
                            Real-time analysis complete.
                        </div>
                        <button onClick={handleViewReport} className="btn-primary" style={{ padding: '8px 16px', fontSize: 13, gap: 6 }}>
                            View Full Report <ArrowRight size={14} />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LiveScanTerminal;
