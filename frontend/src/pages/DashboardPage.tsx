import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { API_BASE, fetchTickets, fetchTicketStats, getApiErrorMessage } from '../services/api';
import type { Ticket, TicketStats } from '../types/api';
import { formatDate, PriorityBadge, StatusBadge } from '../components/TicketBadges';
import { useAuth } from '../context/AuthContext';
import { CLOUD_PLATFORM } from '../config/cloud';

export default function DashboardPage() {
  const { isAuthenticated, user } = useAuth();
  const [stats, setStats] = useState<TicketStats | null>(null);
  const [recent, setRecent] = useState<Ticket[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;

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
        setError(null);
      } catch (err) {
        if (!cancelled) setError(getApiErrorMessage(err, 'Não foi possível carregar o resumo.'));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const visibleStats = isAuthenticated ? stats : null;
  const visibleRecent = isAuthenticated ? recent : [];
  const visibleError = isAuthenticated ? error : null;

  const statCards = [
    {
      label: 'Total de chamados',
      value: visibleStats?.total ?? '—',
      foot: 'Base geral',
      stripe: 'stat-stripe-blue',
    },
    {
      label: 'Abertos',
      value: visibleStats?.open ?? '—',
      foot: 'Aguardando atendimento',
      stripe: 'stat-stripe-purple',
    },
    {
      label: 'Em andamento',
      value: visibleStats?.inProgress ?? '—',
      foot: 'Em tratamento',
      stripe: 'stat-stripe-orange',
    },
    {
      label: 'Resolvidos',
      value: visibleStats?.resolved ?? '—',
      foot: `Fechados: ${visibleStats?.closed ?? '—'}`,
      stripe: 'stat-stripe-accent',
    },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Painel do Service Desk</h1>
          <p className="page-sub">
            Visão operacional de chamados · {CLOUD_PLATFORM.badge} · API em <code>{API_BASE}</code>
          </p>
        </div>
        <div className="page-actions">
          {isAuthenticated ? (
            <Link to="/tickets" className="btn btn-primary">
              Ver chamados
            </Link>
          ) : (
            <Link to="/login" className="btn btn-primary">
              Entrar no painel
            </Link>
          )}
        </div>
      </div>

      {!isAuthenticated ? (
        <>
          <article className="ws-card">
            <div className="ws-card-stripe" />
            <div className="ws-card-body">
              <h2 className="ws-name">Autenticação necessária para consultar chamados</h2>
              <p className="ws-desc">
                Entre com as credenciais de demonstração ou crie uma conta para visualizar métricas em
                tempo real, abrir chamados e acompanhar o histórico de atendimento.
              </p>
              <div className="demo-credentials">
                <span>
                  E-mail: <code>admin@servicedesk.local</code>
                </span>
                <span>
                  Senha: <code>Admin@123</code>
                </span>
              </div>
            </div>
            <div className="ws-card-footer">
              <span>JWT Bearer · Sessão segura</span>
              <div className="page-actions">
                <a
                  href={`${API_BASE}/swagger`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost btn-sm"
                >
                  Swagger API ↗
                </a>
                <Link to="/login" className="btn btn-primary btn-sm">
                  Entrar ou criar conta
                </Link>
              </div>
            </div>
          </article>

          <section className="ws-grid" aria-label="Visão geral da plataforma">
            <article className="ws-card">
              <div className="ws-card-stripe blue" />
              <div className="ws-card-body">
                <h2 className="ws-name">Autenticação JWT</h2>
                <p className="ws-desc">
                  Login e cadastro com validação de token no navegador e revalidação automática da sessão.
                </p>
                <div className="ws-path">/api/auth/login · /api/auth/register · /api/auth/me</div>
              </div>
              <div className="ws-card-footer">
                <span>BCrypt + Bearer</span>
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Acessar
                </Link>
              </div>
            </article>

            <article className="ws-card">
              <div className="ws-card-stripe" />
              <div className="ws-card-body">
                <h2 className="ws-name">Ciclo de vida auditável</h2>
                <p className="ws-desc">
                  Fluxo Aberto → Em andamento → Resolvido → Fechado com trilha automática de alterações.
                </p>
                <div className="ws-path">/api/tickets · /api/tickets/stats</div>
              </div>
              <div className="ws-card-footer">
                <span>PostgreSQL + EF Core</span>
                <Link to="/tickets" className="btn btn-ghost btn-sm">
                  Chamados
                </Link>
              </div>
            </article>

            <article className="ws-card">
              <div className="ws-card-stripe purple" />
              <div className="ws-card-body">
                <h2 className="ws-name">OpenAPI & Observabilidade</h2>
                <p className="ws-desc">
                  Documentação interativa disponível via Swagger UI e verificação contínua de saúde.
                </p>
                <div className="ws-path">{`${API_BASE}/swagger · ${API_BASE}/health`}</div>
              </div>
              <div className="ws-card-footer">
                <span>{CLOUD_PLATFORM.badge}</span>
                <a
                  href={`${API_BASE}/swagger`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost btn-sm"
                >
                  Abrir Swagger
                </a>
              </div>
            </article>
          </section>
        </>
      ) : (
        <>
          {visibleError && (
            <p className="alert alert-error" role="alert">
              {visibleError} — se acabou de subir o ambiente, aguarde alguns segundos e recarregue a página.
            </p>
          )}

          <section className="stats" aria-label="Resumo dos chamados">
            {statCards.map((card) => (
              <article key={card.label} className="stat-card">
                <div className={`stat-stripe ${card.stripe}`} aria-hidden="true" />
                <div className="stat-label">{card.label}</div>
                <div className="stat-value">{card.value}</div>
                <div className="stat-foot">{card.foot}</div>
              </article>
            ))}
          </section>

          <section className="ws-card">
            <div className="ws-card-stripe blue" />
            <div className="ws-card-body">
              <div className="card-header-row">
                <h2>Chamados recentes</h2>
                <Link to="/tickets" className="btn btn-ghost btn-sm">
                  Ver todos →
                </Link>
              </div>
              {visibleRecent.length === 0 ? (
                <p className="muted">
                  {user
                    ? 'Nenhum chamado por aqui ainda. Abra o primeiro na tela de chamados.'
                    : 'Nenhum chamado encontrado.'}
                </p>
              ) : (
                <ul className="recent-list">
                  {visibleRecent.map((ticket) => (
                    <li key={ticket.id}>
                      <span className="recent-main">
                        <Link to="/tickets" className="ticket-title-link">
                          {ticket.title}
                        </Link>
                        <span className="muted small">
                          atualizado em {formatDate(ticket.updatedAt)}
                        </span>
                      </span>
                      <span className="recent-badges">
                        <StatusBadge status={ticket.status} />
                        <PriorityBadge priority={ticket.priority} />
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </>
      )}
    </>
  );
}
