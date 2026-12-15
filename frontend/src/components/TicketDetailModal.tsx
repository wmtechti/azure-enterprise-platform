import { useEffect, useState } from 'react';
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  TICKET_PRIORITY,
  TICKET_STATUS,
  type Ticket,
  type TicketPriorityValue,
  type TicketStatusValue,
} from '../types/api';
import { deleteTicket, getApiErrorMessage, updateTicket } from '../services/api';
import { formatDateTime, PriorityBadge, StatusBadge } from './TicketBadges';

interface Props {
  ticket: Ticket | null;
  isAdmin: boolean;
  onClose: () => void;
  onChanged: (updated: Ticket) => void;
  onDeleted: (id: string) => void;
}

const STATUS_OPTIONS: { value: TicketStatusValue; label: string }[] = [
  { value: TICKET_STATUS.Open, label: STATUS_LABELS[1] },
  { value: TICKET_STATUS.InProgress, label: STATUS_LABELS[2] },
  { value: TICKET_STATUS.Resolved, label: STATUS_LABELS[3] },
  { value: TICKET_STATUS.Closed, label: STATUS_LABELS[4] },
];

const PRIORITY_OPTIONS: { value: TicketPriorityValue; label: string }[] = [
  { value: TICKET_PRIORITY.Low, label: PRIORITY_LABELS[1] },
  { value: TICKET_PRIORITY.Medium, label: PRIORITY_LABELS[2] },
  { value: TICKET_PRIORITY.High, label: PRIORITY_LABELS[3] },
  { value: TICKET_PRIORITY.Critical, label: PRIORITY_LABELS[4] },
];

export default function TicketDetailModal({ ticket, isAdmin, onClose, onChanged, onDeleted }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    setError(null);
    setConfirmingDelete(false);
    if (!ticket) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [ticket, onClose]);

  if (!ticket) return null;

  const applyUpdate = async (payload: { status?: TicketStatusValue; priority?: TicketPriorityValue }) => {
    setError(null);
    setSaving(true);
    try {
      const updated = await updateTicket(ticket.id, payload);
      onChanged(updated);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Não foi possível atualizar o chamado.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setError(null);
    setSaving(true);
    try {
      await deleteTicket(ticket.id);
      onDeleted(ticket.id);
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Não foi possível excluir o chamado (requer perfil Admin).'));
    } finally {
      setSaving(false);
    }
  };

  const history = [...ticket.history].sort((a, b) => b.changedAt.localeCompare(a.changedAt));

  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <div
        className="modal modal-wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ticket-detail-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="ticket-detail-title">{ticket.title}</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Fechar detalhes">
            ✕
          </button>
        </div>

        <div className="detail-badges">
          <StatusBadge status={ticket.status} />
          <PriorityBadge priority={ticket.priority} />
          <span className="muted small">criado em {formatDateTime(ticket.createdAt)}</span>
        </div>

        <p className="ticket-description">{ticket.description}</p>

        <dl className="detail-grid">
          <div>
            <dt>Última atualização</dt>
            <dd>{formatDateTime(ticket.updatedAt)}</dd>
          </div>
          <div>
            <dt>Resolvido em</dt>
            <dd>{ticket.resolvedAt ? formatDateTime(ticket.resolvedAt) : '—'}</dd>
          </div>
          <div>
            <dt>Fechado em</dt>
            <dd>{ticket.closedAt ? formatDateTime(ticket.closedAt) : '—'}</dd>
          </div>
          <div>
            <dt>ID do chamado</dt>
            <dd className="mono small">{ticket.id}</dd>
          </div>
        </dl>

        <div className="field-row">
          <div className="field">
            <label htmlFor="detail-status">Status</label>
            <select
              id="detail-status"
              value={ticket.status}
              disabled={saving}
              onChange={(e) => void applyUpdate({ status: Number(e.target.value) as TicketStatusValue })}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="detail-priority">Prioridade</label>
            <select
              id="detail-priority"
              value={ticket.priority}
              disabled={saving}
              onChange={(e) => void applyUpdate({ priority: Number(e.target.value) as TicketPriorityValue })}
            >
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <p className="alert alert-error" role="alert">
            {error}
          </p>
        )}

        <h3 className="section-subtitle">Histórico</h3>
        {history.length === 0 ? (
          <p className="muted">Nenhum histórico registrado ainda.</p>
        ) : (
          <ul className="history-list">
            {history.map((h) => (
              <li key={h.id}>
                <span className="history-field">{h.fieldName}</span>
                <span className="history-change">
                  {h.oldValue ?? '—'} → <strong>{h.newValue ?? '—'}</strong>
                </span>
                <span className="muted small">{formatDateTime(h.changedAt)}</span>
              </li>
            ))}
          </ul>
        )}

        {ticket.attachments.length > 0 && (
          <>
            <h3 className="section-subtitle">Anexos ({ticket.attachments.length})</h3>
            <ul className="history-list">
              {ticket.attachments.map((a) => (
                <li key={a.id}>
                  <span className="history-field">{a.fileName}</span>
                  <span className="muted small">
                    {a.contentType} · {(a.fileSize / 1024).toFixed(1)} KB · {formatDateTime(a.uploadedAt)}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}

        {isAdmin && (
          <div className="detail-danger-zone">
            {confirmingDelete ? (
              <>
                <span>Excluir este chamado? Esta ação não pode ser desfeita.</span>
                <button type="button" className="btn btn-danger" onClick={() => void handleDelete()} disabled={saving}>
                  {saving ? 'Excluindo…' : 'Sim, excluir'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setConfirmingDelete(false)} disabled={saving}>
                  Cancelar
                </button>
              </>
            ) : (
              <button type="button" className="btn btn-danger-outline" onClick={() => setConfirmingDelete(true)}>
                Excluir chamado
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
