import api from './api';

const issueService = {
    /**
     * List issues for a scan
     * @param {string} scanId
     * @param {{ type?: string, severity?: string }} filters
     */
    async list(scanId, filters = {}) {
        const params = new URLSearchParams();
        if (filters.type) params.set('type', filters.type);
        if (filters.severity) params.set('severity', filters.severity);
        const { data } = await api.get(`/issues/${scanId}?${params}`);
        return data;
    },

    /** Get summary counts (by severity) */
    async summary(scanId) {
        const { data } = await api.get(`/issues/${scanId}/summary`);
        return data.summary;
    },
};

export default issueService;
