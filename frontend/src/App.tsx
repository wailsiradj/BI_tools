import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import FileManager from './pages/FileManager';
import Dashboard from './pages/Dashboard';
import CompanyDashboard from './pages/CompanyDashboard';
import UserManagement from './pages/UserManagement';
import DataSources from './pages/DataSources';
import DataPipelines from './pages/Pipelines';
import UserSettings from './pages/UserSettings';
import CompanySettings from './pages/CompanySettings';
import Datasets from './pages/Datasets';
import DashboardBuilder from './pages/DashboardBuilder';
import Visualizations from './pages/Visualizations';
import DashboardLayout from './layouts/DashboardLayout';
import { useAuthStore } from './store/authStore';
import { Toaster } from '@/components/ui/sonner';

// Protected Route Wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
};

// Public Route Wrapper — redirect to app if already logged in
const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return isAuthenticated ? <Navigate to="/company" /> : <>{children}</>;
};

function App() {
  return (
    <>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Dashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/company"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <CompanyDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/company/users"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <UserManagement />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/files"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <FileManager />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/sources"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <DataSources />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/pipelines"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <DataPipelines />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/datasets"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Datasets />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/visualizations"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Visualizations />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboards"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <DashboardBuilder />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <UserSettings />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/company/settings"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <CompanySettings />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route path="/" element={<PublicRoute><LandingPage /></PublicRoute>} />
        </Routes>
      </Router>
      <Toaster position="top-right" closeButton richColors />
    </>
  );
}

export default App;
