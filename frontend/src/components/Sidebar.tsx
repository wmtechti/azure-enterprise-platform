import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { API_BASE } from '../services/api';
import { CLOUD_PLATFORM } from '../config/cloud';
import { TICKET_STATUS } from '../types/api';

export default function Sidebar() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const activeStatus = searchParams.get('status') ?? 'all';
  const onTickets = location.pathname.startsWith('/tickets');

  return (
    <aside className="sidebar" aria-label="Menu lateral">
      <div className="sidebar-label">Navegação</div>
      <Link to="/" className={location.pathname === '/' ? 'nav-item active' : 'nav-item'}>
        Painel
      </Link>
      <Link
        to="/tickets"
        className={onTickets && activeStatus === 'all' ? 'nav-item active' : 'nav-item'}
      >
        Chamados
      </Link>

      <div className="sidebar-label">Visões</div>
      <Link
        to={`/tickets?status=${TICKET_STATUS.Open}`}
        className={onTickets && activeStatus === String(TICKET_STATUS.Open) ? 'nav-item active' : 'nav-item'}
      >
        Abertos
      </Link>
      <Link
        to={`/tickets?status=${TICKET_STATUS.InProgress}`}
        className={
          onTickets && activeStatus === String(TICKET_STATUS.InProgress) ? 'nav-item active' : 'nav-item'
        }
      >
        Em andamento
      </Link>
      <Link
        to={`/tickets?status=${TICKET_STATUS.Resolved}`}
        className={
          onTickets && activeStatus === String(TICKET_STATUS.Resolved) ? 'nav-item active' : 'nav-item'
        }
      >
        Resolvidos
      </Link>
      <Link
        to={`/tickets?status=${TICKET_STATUS.Closed}`}
        className={onTickets && activeStatus === String(TICKET_STATUS.Closed) ? 'nav-item active' : 'nav-item'}
      >
        Fechados
      </Link>

      <div className="sidebar-label">Referência</div>
      <Link
        to="/architecture"
        className={location.pathname.startsWith('/architecture') ? 'nav-item active' : 'nav-item'}
      >
        Arquitetura &amp; Bastidores
        <span className="nav-badge">Cloud</span>
      </Link>
      <a
        href={`${API_BASE}/swagger`}
        target="_blank"
        rel="noopener noreferrer"
        className="nav-item"
      >
        Swagger API
        <span className="nav-badge">OpenAPI</span>
      </a>

      <div className="sidebar-footer">
        <span>Plataforma alvo</span>
        <code>{CLOUD_PLATFORM.badge}</code>
      </div>
    </aside>
  );
}
