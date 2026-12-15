import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  type TicketPriorityValue,
  type TicketStatusValue,
} from '../types/api';

export function StatusBadge({ status }: { status: TicketStatusValue }) {
  const slug = { 1: 'open', 2: 'progress', 3: 'resolved', 4: 'closed' }[status];
  return <span className={`pill pill-status-${slug}`}>{STATUS_LABELS[status]}</span>;
}

export function PriorityBadge({ priority }: { priority: TicketPriorityValue }) {
  const slug = { 1: 'low', 2: 'medium', 3: 'high', 4: 'critical' }[priority];
  return <span className={`pill pill-priority-${slug}`}>{PRIORITY_LABELS[priority]}</span>;
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('pt-BR');
}
