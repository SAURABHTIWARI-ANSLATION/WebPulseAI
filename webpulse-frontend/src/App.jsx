import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import DashboardLayout from './components/layout/DashboardLayout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AddWebsite from './pages/AddWebsite';
import ScanResults from './pages/ScanResults';
import SEOIssues from './pages/SEOIssues';
import Performance from './pages/Performance';
import Security from './pages/Security';
import Settings from './pages/Settings';
import WebsiteRedirect from './pages/WebsiteRedirect';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)' }}>
      <div style={{ width: 32, height: 32, border: '3px solid #6366f1', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    </div>
  );
  return user ? children : <Navigate to="/login" replace />;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/dashboard" replace /> : children;
};

const App = () => (
  <Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />

    <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/add-website" element={<AddWebsite />} />
      {/* :websiteId is the scan ID on the results/detail pages */}
      <Route path="/scan/:websiteId" element={<ScanResults />} />
      <Route path="/site/:id" element={<WebsiteRedirect />} />
      <Route path="/seo/:websiteId" element={<SEOIssues />} />
      <Route path="/performance/:websiteId" element={<Performance />} />
      <Route path="/security/:websiteId" element={<Security />} />
      <Route path="/settings" element={<Settings />} />
    </Route>

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default App;
