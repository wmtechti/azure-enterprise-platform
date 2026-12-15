import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchTicketStats, getApiErrorMessage } from '../services/api';
import { API_BASE } from '../services/api';
import type { Ticket, TicketStats } from '../types/api';
import { fetchTickets } from '../services/api';
import { formatDate, PriorityBadge, StatusBadge } from '../components/TicketBadges';
import { useApiHealth } from '../hooks/useApiHealth';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const health = useApiHealth();
  const { user } = useAuth();
  const [stats, setStats] = useState<TicketStats | null>(null);
  const [recent, setRecent] = useState<Ticket[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [freshStats, paged] = await Promise.all([fetchTicketStats(), fetchTickets(1, 5)]);
        if (cancelled) return;
        setStats(freshStats);
        setRecent(
          [...paged.items]
            .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
            .slice(0, 5),
        );
      } catch (err) {
        if (!cancelled) setError(getApiErrorMessage(err, 'Não foi possível carregar o resumo.'));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const cards = [
    { label: 'Total de chamados', value: stats?.total ?? '—' },
    { label: 'Abertos', value: stats?.open ?? '—' },
    { label: 'Em andamento', value: stats?.inProgress ?? '—' },
    { label: 'Resolvidos', value: stats?.resolved ?? '—' },
    { label: 'Fechados', value: stats?.closed ?? '—' },
  ];

  return (
    <main className="page">
      <div className="page-heading">
        <div>
          <h1>Painel do Service Desk</h1>
          <p className="muted">
            Visão geral dos chamados — API em <strong>{API_BASE}</strong>, backend .NET 8 com JWT e
            PostgreSQL.
          </p>
        </div>
        <span className={`health-badge health-${health}`} role="status">
          <span className="health-dot" aria-hidden="true" />
          {health === 'checking' ? 'API: verificando…' : health === 'ok' ? 'API Healthy' : 'API offline'}
        </span>
      </div>

      {error && (
        <p className="alert alert-error" role="alert">
          {error} — se acabou de subir o ambiente, aguarde alguns segundos e recarregue a página.
        </p>
      )}

      <section className="stat-grid" aria-label="Resumo dos chamados">
        {cards.map((card) => (
          <article key={card.label} className="card stat-card">
            <span className="stat-value">{card.value}</span>
            <span className="stat-label">{card.label}</span>
          </article>
        ))}
      </section>

      <section className="card">
        <div className="card-header-row">
          <h2>Chamados recentes</h2>
          <Link to="/tickets" className="btn btn-ghost btn-sm">
            Ver todos →
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="muted">
            {user
              ? 'Nenhum chamado por aqui ainda. Abra o primeiro na tela de chamados.'
              : 'Faça login para ver e abrir chamados.'}
          </p>
        ) : (
          <ul className="recent-list">
            {recent.map((ticket) => (
              <li key={ticket.id}>
                <span className="recent-main">
                  <Link to="/tickets" className="ticket-title-link">
                    {ticket.title}
                  </Link>
                  <span className="muted small">atualizado em {formatDate(ticket.updatedAt)}</span>
                </span>
                <span className="recent-badges">
                  <StatusBadge status={ticket.status} />
                  <PriorityBadge priority={ticket.priority} />
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <h2>Como esta aplicação funciona</h2>
        <ol className="how-list">
          <li>
            <strong>Autenticação JWT</strong> — login e cadastro em <code>/api/auth/login</code> e{' '}
            <code>/api/auth/register</code>; a sessão fica no navegador e é revalidada em{' '}
            <code>/api/auth/me</code>.
          </li>
          <li>
            <strong>Ciclo de vida do chamado</strong> — Aberto → Em andamento → Resolvido → Fechado,
            com histórico automático de cada alteração (status, prioridade, título, descrição).
          </li>
          <li>
            <strong>Infra local</strong> — <code>docker compose up --build</code> sobe PostgreSQL,
            API .NET 8 em <code>:5000</code> e este frontend em <code>:5173</code>.
          </li>
        </ol>
        {!user && (
          <Link to="/login" className="btn btn-primary">
            Entrar ou criar conta
          </Link>
        )}
      </section>
    </main>
  );
}
