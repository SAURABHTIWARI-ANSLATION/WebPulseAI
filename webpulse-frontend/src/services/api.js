import axios from 'axios';
import { auth } from '../config/firebase';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

const api = axios.create({
    baseURL: BASE_URL,
    timeout: 30000,
    headers: { 'Content-Type': 'application/json' },
});

// Inject Firebase auth token & workspace context on every request
api.interceptors.request.use(async (config) => {
    try {
        const user = auth.currentUser;
        if (user) {
            const token = await user.getIdToken();
            config.headers.Authorization = `Bearer ${token}`;
        }

        // Inject Workspace context for multi-tenancy
        const workspaceId = localStorage.getItem('activeWorkspaceId');
        if (workspaceId) {
            config.headers['x-workspace-id'] = workspaceId;
        }
    } catch (err) {
        console.warn('Could not inject auth/workspace headers:', err.message);
    }
    return config;
});

// Normalize errors
api.interceptors.response.use(
    (res) => res,
    (err) => {
        const message =
            err.response?.data?.error?.message ||
            err.response?.data?.error ||
            err.message ||
            'Unknown error';
        return Promise.reject(new Error(message));
    }
);

export default api;
