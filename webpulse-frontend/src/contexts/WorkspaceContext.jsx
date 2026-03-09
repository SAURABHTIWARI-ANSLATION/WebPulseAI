import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const WorkspaceContext = createContext();

export function useWorkspace() {
    return useContext(WorkspaceContext);
}

export function WorkspaceProvider({ children }) {
    const { user } = useAuth();
    const [workspaces, setWorkspaces] = useState([]);
    const [activeWorkspace, setActiveWorkspace] = useState(null);
    const [isLoadingWorkspaces, setIsLoadingWorkspaces] = useState(true);

    useEffect(() => {
        if (!user) {
            setWorkspaces([]);
            setActiveWorkspace(null);
            localStorage.removeItem('activeWorkspaceId');
            setIsLoadingWorkspaces(false);
            return;
        }

        const fetchWorkspaces = async () => {
            try {
                // Ensure auth token is ready (sometimes Firebase takes a sec)
                const storedId = localStorage.getItem('activeWorkspaceId');

                const response = await api.get('/workspaces');
                const userWorkspaces = response.data.workspaces || [];
                setWorkspaces(userWorkspaces);

                if (userWorkspaces.length > 0) {
                    // Find previously active, or default to the first one
                    const found = userWorkspaces.find(w => w.id === storedId);
                    if (found) {
                        switchWorkspace(found);
                    } else {
                        switchWorkspace(userWorkspaces[0]);
                    }
                }
            } catch (err) {
                console.error('Failed to load workspaces:', err);
                // Handle 401/403 gracefully in UI
            } finally {
                setIsLoadingWorkspaces(false);
            }
        };

        fetchWorkspaces();
    }, [user]);

    const switchWorkspace = (workspace) => {
        setActiveWorkspace(workspace);
        localStorage.setItem('activeWorkspaceId', workspace.id);
        // Dispatch an event so components know to re-fetch data based on new workspace
        window.dispatchEvent(new Event('workspaceChanged'));
    };

    const addWorkspace = (newWorkspace) => {
        setWorkspaces(prev => [...prev, newWorkspace]);
        switchWorkspace(newWorkspace);
    };

    const value = {
        workspaces,
        activeWorkspace,
        switchWorkspace,
        addWorkspace,
        isLoadingWorkspaces,
        isOwner: activeWorkspace?.ownerId === user?.uid,
        myRole: activeWorkspace?.members?.[user?.uid]?.role || 'viewer'
    };

    return (
        <WorkspaceContext.Provider value={value}>
            {children}
        </WorkspaceContext.Provider>
    );
}
