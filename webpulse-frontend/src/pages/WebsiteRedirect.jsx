import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import scanService from '../services/scanService';

const WebsiteRedirect = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchLatestScan = async () => {
            try {
                const latestScans = await scanService.listByWebsite(id);
                if (latestScans && latestScans.length > 0) {
                    navigate(`/scan/${latestScans[0].id}`, { replace: true });
                } else {
                    // No scans found, fallback to dashboard
                    navigate('/dashboard', { replace: true });
                }
            } catch (err) {
                console.error('Failed to resolve website latest scan:', err);
                navigate('/dashboard', { replace: true });
            }
        };

        fetchLatestScan();
    }, [id, navigate]);

    return (
        <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)' }}>
            <div style={{ width: 32, height: 32, border: '3px solid #6366f1', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        </div>
    );
};

export default WebsiteRedirect;
