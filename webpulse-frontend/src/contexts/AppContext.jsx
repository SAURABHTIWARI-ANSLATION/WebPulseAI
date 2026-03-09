import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { useWorkspace } from './WorkspaceContext';
import websiteService from '../services/websiteService';

const AppContext = createContext(null);

export const useApp = () => {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error('useApp must be used inside AppProvider');
    return ctx;
};

export const AppProvider = ({ children }) => {
    const { user } = useAuth();
    const { activeWorkspace } = useWorkspace();
    const [websites, setWebsites] = useState([]);
    const [websitesLoading, setWebsitesLoading] = useState(false);
    const [selectedWebsite, setSelectedWebsite] = useState(null);
    const [selectedScan, setSelectedScan] = useState(null);

    const loadWebsites = useCallback(async () => {
        if (!user || !activeWorkspace) return;
        setWebsitesLoading(true);
        try {
            const list = await websiteService.list();
            setWebsites(list);
            if (list.length > 0 && !selectedWebsite) {
                setSelectedWebsite(list[0]);
            }
        } catch (err) {
            console.error('Failed to load websites:', err.message);
        } finally {
            setWebsitesLoading(false);
        }
    }, [user, activeWorkspace]); // removed selectedWebsite from deps to prevent infinite loop reloading, it just uses state

    useEffect(() => {
        if (user && activeWorkspace) loadWebsites();
        else {
            setWebsites([]);
            setSelectedWebsite(null);
            setSelectedScan(null);
        }
    }, [user, activeWorkspace]);

    const addWebsite = async ({ url, name }) => {
        const w = await websiteService.create({ url, name });
        setWebsites(prev => [w, ...prev]);
        setSelectedWebsite(w);
        return w;
    };

    const removeWebsite = async (id) => {
        await websiteService.remove(id);
        setWebsites(prev => prev.filter(w => w.id !== id));
        if (selectedWebsite?.id === id) setSelectedWebsite(websites[0] || null);
    };

    return (
        <AppContext.Provider value={{
            websites, websitesLoading,
            selectedWebsite, setSelectedWebsite,
            selectedScan, setSelectedScan,
            loadWebsites, addWebsite, removeWebsite,
        }}>
            {children}
        </AppContext.Provider>
    );
};

export default AppContext;
