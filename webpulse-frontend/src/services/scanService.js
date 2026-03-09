import api from './api';

const scanService = {
    /** Start a new scan for a website */
    async create({ websiteId, url }) {
        const { data } = await api.post('/scans', { websiteId, url });
        return data.scan;
    },

    /** Get scan status and basic info */
    async get(scanId) {
        const { data } = await api.get(`/scans/${scanId}`);
        return data.scan;
    },

    /** Get full scan results (call after status === 'completed') */
    async getResults(scanId) {
        const { data } = await api.get(`/scans/${scanId}/results`);
        return data.scan;
    },

    /** List all scans for a website */
    async listByWebsite(websiteId) {
        const { data } = await api.get(`/scans/website/${websiteId}`);
        return data.scans;
    },
};

export default scanService;
