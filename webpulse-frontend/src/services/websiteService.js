import api from './api';

const websiteService = {
    /** List all websites for current user */
    async list() {
        const { data } = await api.get('/websites');
        return data.websites;
    },

    /** Create a new website */
    async create({ url, name }) {
        const { data } = await api.post('/websites', { url, name });
        return data.website;
    },

    /** Get a single website by ID */
    async get(id) {
        const { data } = await api.get(`/websites/${id}`);
        return data.website;
    },

    /** Update website name */
    async update(id, { name }) {
        const { data } = await api.put(`/websites/${id}`, { name });
        return data;
    },

    /** Delete a website */
    async remove(id) {
        await api.delete(`/websites/${id}`);
    },
};

export default websiteService;
