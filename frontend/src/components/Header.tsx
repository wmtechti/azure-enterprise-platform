import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApiHealth } from '../hooks/useApiHealth';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../services/api';
import { CLOUD_PLATFORM } from '../config/cloud';

export default function Header() {
  const health = useApiHealth();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <header className="topbar">
        <Link to="/" className="topbar-brand" aria-label="Service Desk — página inicial">
          <span className="brand-icon" aria-hidden="true">
            SD
          </span>
          <span>Service Desk</span>
        </Link>

        <span className="cloud-pill" title={`Ambiente: ${CLOUD_PLATFORM.badge}`}>
          {CLOUD_PLATFORM.badge}
        </span>

        <div className="topbar-sep" />

        <a
          href={`${API_BASE}/swagger`}
          target="_blank"
          rel="noopener noreferrer"
          className="topbar-link"
          title="Abrir documentação interativa OpenAPI / Swagger"
        >
          Swagger API ↗
        </a>

        <span
          className={`topbar-pill health-${health}`}
          role="status"
          title={
            health === 'ok'
              ? 'API respondendo em /health'
              : 'Verifique se o backend está no ar (docker compose up)'
          }
        >
          <span className="dot" aria-hidden="true" />
          {health === 'checking' ? 'API…' : health === 'ok' ? 'API Healthy' : 'API offline'}
        </span>

        {user ? (
          <div className="topbar-user">
            <span className="avatar" aria-hidden="true">
              {user.fullName.trim().charAt(0).toUpperCase() || '?'}
            </span>
            <span className="logged-user-name" title={user.email}>
              {user.fullName}
            </span>
            {user.role === 'Admin' && <span className="pill pill-role">Admin</span>}
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
              Sair
            </button>
          </div>
        ) : (
          <Link to="/login" className="btn btn-primary btn-sm">
            Entrar
          </Link>
        )}
      </header>

      <nav className="mobile-nav" aria-label="Navegação rápida">
        <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
          Painel
        </Link>
        <Link to="/tickets" className={location.pathname.startsWith('/tickets') ? 'active' : ''}>
          Chamados
        </Link>
        <a href={`${API_BASE}/swagger`} target="_blank" rel="noopener noreferrer">
          Swagger API ↗
        </a>
      </nav>
    </>
  );
}
