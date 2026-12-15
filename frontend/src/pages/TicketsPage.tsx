import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import TicketFormModal from '../components/TicketFormModal';
import TicketDetailModal from '../components/TicketDetailModal';
import { formatDate, PriorityBadge, StatusBadge } from '../components/TicketBadges';
import { fetchTicketStats, fetchTickets, getApiErrorMessage } from '../services/api';
import {
  STATUS_LABELS,
  TICKET_STATUS,
  type Ticket,
  type TicketPriorityValue,
  type TicketStatusValue,
  type TicketStats,
} from '../types/api';

type StatusFilter = 'all' | TicketStatusValue;

const FILTERS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: TICKET_STATUS.Open, label: STATUS_LABELS[1] },
  { value: TICKET_STATUS.InProgress, label: STATUS_LABELS[2] },
  { value: TICKET_STATUS.Resolved, label: STATUS_LABELS[3] },
  { value: TICKET_STATUS.Closed, label: STATUS_LABELS[4] },
];

const PRIORITY_WEIGHT: Record<TicketPriorityValue, number> = { 1: 0, 2: 1, 3: 2, 4: 3 };

export default function TicketsPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [stats, setStats] = useState<TicketStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [paged, freshStats] = await Promise.all([fetchTickets(1, 100), fetchTicketStats()]);
      setTickets(paged.items);
      setStats(freshStats);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Não foi possível carregar os chamados.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return tickets
      .filter((t) => statusFilter === 'all' || t.status === statusFilter)
      .filter(
        (t) =>
          term === '' ||
          t.title.toLowerCase().includes(term) ||
          t.description.toLowerCase().includes(term),
      )
      .sort(
        (a, b) =>
          PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority] ||
          b.createdAt.localeCompare(a.createdAt),
      );
  }, [tickets, search, statusFilter]);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedId) ?? null,
    [tickets, selectedId],
  );

  const handleChanged = (updated: Ticket) => {
    setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    void load();
  };

  const handleDeleted = (id: string) => {
    setTickets((prev) => prev.filter((t) => t.id !== id));
    void load();
  };

  const statCards = [
    { label: 'Total de chamados', value: stats?.total ?? tickets.length, tone: 'neutral' },
    { label: 'Abertos', value: stats?.open ?? 0, tone: 'open' },
    { label: 'Em andamento', value: stats?.inProgress ?? 0, tone: 'progress' },
    { label: 'Resolvidos', value: stats?.resolved ?? 0, tone: 'resolved' },
    { label: 'Fechados', value: stats?.closed ?? 0, tone: 'closed' },
  ];

  return (
    <main className="page">
      <div className="page-heading">
        <div>
          <h1>Chamados</h1>
          <p className="muted">
            {user ? `Olá, ${user.fullName.split(' ')[0]} — ` : ''}
            acompanhe, filtre e atualize os chamados do Service Desk.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setCreateOpen(true)}>
          + Novo chamado
        </button>
      </div>

      <section className="stat-grid" aria-label="Resumo dos chamados">
        {statCards.map((card) => (
          <article key={card.label} className="card stat-card">
            <span className="stat-value">{card.value}</span>
            <span className="stat-label">{card.label}</span>
            <span className={`stat-tone stat-tone-${card.tone}`} aria-hidden="true" />
          </article>
        ))}
      </section>

      <div className="toolbar">
        <input
          type="search"
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por título ou descrição…"
          aria-label="Buscar chamados por título ou descrição"
        />
        <div className="chip-group" role="group" aria-label="Filtrar por status">
          {FILTERS.map((f) => (
            <button
              key={String(f.value)}
              type="button"
              aria-pressed={statusFilter === f.value}
              className={statusFilter === f.value ? 'chip is-active' : 'chip'}
              onClick={() => setStatusFilter(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-sm" onClick={() => void load()}>
            Tentar novamente
          </button>
        </div>
      )}

      {loading ? (
        <p className="muted">Carregando chamados…</p>
      ) : filtered.length === 0 ? (
        <section className="card empty-state">
          <h2>Nenhum chamado encontrado</h2>
          <p className="muted">
            {tickets.length === 0
              ? 'Ainda não há chamados registrados. Abra o primeiro com o botão “Novo chamado”.'
              : 'Nenhum chamado corresponde à busca/filtro atual. Ajuste os filtros ou limpe a busca.'}
          </p>
          {tickets.length === 0 && (
            <button type="button" className="btn btn-primary" onClick={() => setCreateOpen(true)}>
              + Novo chamado
            </button>
          )}
          {tickets.length > 0 && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
              }}
            >
              Limpar filtros
            </button>
          )}
        </section>
      ) : (
        <div className="ticket-table-wrap">
          <table className="ticket-table">
            <thead>
              <tr>
                <th scope="col">Título</th>
                <th scope="col">Status</th>
                <th scope="col">Prioridade</th>
                <th scope="col">Criado</th>
                <th scope="col">Atualizado</th>
                <th scope="col"><span className="sr-only">Ação</span></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((ticket) => (
                <tr key={ticket.id}>
                  <td>
                    <button
                      type="button"
                      className="ticket-title-link"
                      onClick={() => setSelectedId(ticket.id)}
                      title="Ver detalhes e histórico"
                    >
                      {ticket.title}
                    </button>
                    <span className="ticket-desc-preview">{ticket.description}</span>
                  </td>
                  <td><StatusBadge status={ticket.status} /></td>
                  <td><PriorityBadge priority={ticket.priority} /></td>
                  <td className="nowrap">{formatDate(ticket.createdAt)}</td>
                  <td className="nowrap">{formatDate(ticket.updatedAt)}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setSelectedId(ticket.id)}
                    >
                      Detalhes
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="muted small list-footnote">
        Mostrando {filtered.length} de {tickets.length} chamado(s). Clique no título para ver detalhes,
        alterar status/prioridade e consultar o histórico. Voltou algo errado?{' '}
        <Link to="/">Ir para o painel</Link>
      </p>

      <TicketFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => void load()}
      />
      <TicketDetailModal
        ticket={selectedTicket}
        isAdmin={user?.role === 'Admin'}
        onClose={() => setSelectedId(null)}
        onChanged={handleChanged}
        onDeleted={handleDeleted}
      />
    </main>
  );
}
