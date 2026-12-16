import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import DashboardPage from './pages/DashboardPage';
import TicketsPage from './pages/TicketsPage';
import ArchitecturePage from './pages/ArchitecturePage';
import LoginPage from './pages/LoginPage';
import { useAuth } from './context/AuthContext';
import { CLOUD_PLATFORM } from './config/cloud';
import { API_BASE } from './services/api';
import './App.css';

function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <div className="shell">
      <Header />
      <div className="main">
        <Sidebar />
        <main className="content">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/architecture" element={<ArchitecturePage />} />
            <Route
              path="/tickets"
              element={
                <RequireAuth>
                  <TicketsPage />
                </RequireAuth>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <footer className="app-footer">
            <span>
              Service Desk v1.0.0 · © 2026 wmaldonado ·{' '}
              <a href="mailto:contato@maldonadopro.com">contato@maldonadopro.com</a> · {CLOUD_PLATFORM.stackSummary}
            </span>
            <a href={`${API_BASE}/swagger`} target="_blank" rel="noopener noreferrer">
              Swagger API ↗
            </a>
          </footer>
        </main>
      </div>
    </div>
  );
}
