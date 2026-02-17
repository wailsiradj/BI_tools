import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import FileManager from './pages/FileManager';
import Dashboard from './pages/Dashboard';
import CompanyDashboard from './pages/CompanyDashboard';
import UserManagement from './pages/UserManagement';
import DashboardLayout from './layouts/DashboardLayout';
import { useAuthStore } from './store/authStore';
import { Toaster } from '@/components/ui/sonner';

// Protected Route Wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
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

          {/* File Manager Route */}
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

          <Route path="/" element={<Navigate to="/company" />} />
        </Routes>
      </Router>
      <Toaster position="top-right" closeButton richColors />
    </>
  );
}

export default App;
