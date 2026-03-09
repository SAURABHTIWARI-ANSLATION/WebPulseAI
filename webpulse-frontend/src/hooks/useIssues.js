import { useState, useEffect } from 'react';
import issueService from '../services/issueService';

const useIssues = (scanId, filters = {}) => {
    const [issues, setIssues] = useState([]);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!scanId) return;
        setLoading(true);
        setError(null);
        issueService.list(scanId, filters)
            .then(data => {
                setIssues(data.issues || []);
                setSummary({ total: data.total });
                setLoading(false);
            })
            .catch(err => {
                setError(err.message);
                setLoading(false);
            });
    }, [scanId, filters.type, filters.severity]);

    return { issues, summary, loading, error };
};

export default useIssues;
