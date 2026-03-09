import { useState, useEffect, useCallback } from 'react';
import scanService from '../services/scanService';

/**
 * Hook to manage scan lifecycle with auto-polling.
 * Polls every 3 seconds while scan is in progress.
 */
const useScan = (scanId) => {
    const [scan, setScan] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const isComplete = scan?.status === 'completed' || scan?.status === 'failed';

    const fetchScan = useCallback(async () => {
        if (!scanId) return;
        try {
            const data = await scanService.getResults(scanId);
            setScan(data);
        } catch (err) {
            setError(err.message);
        }
    }, [scanId]);

    // Initial load
    useEffect(() => {
        if (!scanId) return;
        setLoading(true);
        setError(null);
        scanService.getResults(scanId)
            .then(data => { setScan(data); setLoading(false); })
            .catch(err => { setError(err.message); setLoading(false); });
    }, [scanId]);

    // Poll while not complete
    useEffect(() => {
        if (!scanId || isComplete) return;
        const interval = setInterval(fetchScan, 3000);
        return () => clearInterval(interval);
    }, [scanId, isComplete, fetchScan]);

    const startScan = async ({ websiteId, url }) => {
        setLoading(true);
        setError(null);
        setScan(null);
        try {
            const newScan = await scanService.create({ websiteId, url });
            setScan(newScan);
            return newScan;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { scan, loading, error, isComplete, startScan, refetch: fetchScan };
};

export default useScan;
