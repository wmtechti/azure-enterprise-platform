import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  PRIORITY_LABELS,
  TICKET_PRIORITY,
  type TicketPriorityValue,
} from '../types/api';
import { createTicket, getApiErrorMessage } from '../services/api';

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

const PRIORITY_OPTIONS: { value: TicketPriorityValue; label: string }[] = [
  { value: TICKET_PRIORITY.Low, label: PRIORITY_LABELS[1] },
  { value: TICKET_PRIORITY.Medium, label: PRIORITY_LABELS[2] },
  { value: TICKET_PRIORITY.High, label: PRIORITY_LABELS[3] },
  { value: TICKET_PRIORITY.Critical, label: PRIORITY_LABELS[4] },
];

export default function TicketFormModal({ open, onClose, onCreated }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TicketPriorityValue>(TICKET_PRIORITY.Medium);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await createTicket({ title: title.trim(), description: description.trim(), priority });
      setTitle('');
      setDescription('');
      setPriority(TICKET_PRIORITY.Medium);
      onCreated();
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Não foi possível criar o chamado. Tente novamente.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-ticket-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="new-ticket-title">Novo chamado</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Fechar">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="ticket-title">Título</label>
            <input
              id="ticket-title"
              type="text"
              required
              maxLength={200}
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Resumo curto do problema (ex.: notebook não liga)"
            />
          </div>

          <div className="field">
            <label htmlFor="ticket-description">Descrição</label>
            <textarea
              id="ticket-description"
              required
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva o problema, quando começou e o que já foi tentado."
            />
          </div>

          <div className="field">
            <label htmlFor="ticket-priority">Prioridade</label>
            <select
              id="ticket-priority"
              value={priority}
              onChange={(e) => setPriority(Number(e.target.value) as TicketPriorityValue)}
            >
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <p className="alert alert-error" role="alert">
              {error}
            </p>
          )}

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={submitting}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Abrindo chamado…' : 'Abrir chamado'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
