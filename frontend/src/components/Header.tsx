import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApiHealth } from '../hooks/useApiHealth';
import { useAuth } from '../context/AuthContext';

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
    <header className="app-header">
      <div className="header-inner">
        <Link to="/" className="brand" aria-label="Service Desk — página inicial">
          <span className="brand-mark" aria-hidden="true">
            SD
          </span>
          <span className="brand-text">
            Service Desk
            <small>Gestão de Chamados</small>
          </span>
        </Link>

        <nav className="header-nav" aria-label="Navegação principal">
          <Link to="/" className={location.pathname === '/' ? 'is-active' : ''}>
            Painel
          </Link>
          <Link to="/tickets" className={location.pathname.startsWith('/tickets') ? 'is-active' : ''}>
            Chamados
          </Link>
        </nav>

        <div className="header-status">
          <span
            className={`health-badge health-${health}`}
            role="status"
            title={
              health === 'ok'
                ? 'API respondendo em /health'
                : 'Verifique se o backend está no ar (docker compose up)'
            }
          >
            <span className="health-dot" aria-hidden="true" />
            {health === 'checking' ? 'API: verificando…' : health === 'ok' ? 'API Healthy' : 'API offline'}
          </span>

          {user ? (
            <>
              <span className="logged-user" title={user.email}>
                <span className="avatar" aria-hidden="true">
                  {user.fullName.trim().charAt(0).toUpperCase() || '?'}
                </span>
                <span className="logged-user-name">{user.fullName}</span>
                {user.role === 'Admin' && <span className="pill pill-role">Admin</span>}
              </span>
              <button type="button" className="btn btn-ghost" onClick={handleLogout}>
                Sair
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">
              Entrar
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
