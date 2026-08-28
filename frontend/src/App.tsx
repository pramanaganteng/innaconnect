import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import SheetsPage from './pages/SheetsPage';
import SheetDetailPage from './pages/SheetDetailPage';
import UploadSheetPage from './pages/UploadSheetPage';
import DepartmentsPage from './pages/DepartmentsPage';
import VenuesPage from './pages/VenuesPage';
import DistributeSheetPage from './pages/DistributeSheetPage';
import UsersPage from './pages/UsersPage';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected */}
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Layout />
              </PrivateRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="sheets" element={<SheetsPage />} />
            <Route path="sheets/upload" element={<UploadSheetPage />} />
            <Route path="sheets/:id" element={<SheetDetailPage />} />
            <Route path="departments" element={<DepartmentsPage />} />
            <Route path="venues" element={<VenuesPage />} />
            <Route path="/distribution/new" element={<DistributeSheetPage />} />
            <Route path="users" element={<UsersPage />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;