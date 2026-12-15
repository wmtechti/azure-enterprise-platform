// Tipos espelhando os DTOs reais da API .NET 8.
// ATENÇÃO: os enums são serializados como NÚMEROS pelo System.Text.Json
// (sem JsonStringEnumConverter no Program.cs) — TicketStatus: 1=Open,
// 2=InProgress, 3=Resolved, 4=Closed; TicketPriority: 1=Low..4=Critical.
// Os nomes de campo chegam em camelCase (padrao web do ASP.NET Core).

export type TicketStatusValue = 1 | 2 | 3 | 4;
export type TicketPriorityValue = 1 | 2 | 3 | 4;

export const TICKET_STATUS = {
  Open: 1,
  InProgress: 2,
  Resolved: 3,
  Closed: 4,
} as const satisfies Record<string, TicketStatusValue>;

export const TICKET_PRIORITY = {
  Low: 1,
  Medium: 2,
  High: 3,
  Critical: 4,
} as const satisfies Record<string, TicketPriorityValue>;

export const STATUS_LABELS: Record<TicketStatusValue, string> = {
  1: 'Aberto',
  2: 'Em andamento',
  3: 'Resolvido',
  4: 'Fechado',
};

export const PRIORITY_LABELS: Record<TicketPriorityValue, string> = {
  1: 'Baixa',
  2: 'Média',
  3: 'Alta',
  4: 'Crítica',
};

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: string;
}

export interface AuthResponse {
  token: string;
  expiresAt: string;
  user: User;
}

export interface TicketHistory {
  id: string;
  ticketId: string;
  fieldName: string;
  oldValue: string | null;
  newValue: string | null;
  changedByUserId: string;
  changedAt: string;
}

export interface TicketAttachment {
  id: string;
  ticketId: string;
  fileName: string;
  contentType: string;
  fileSize: number;
  storagePath: string;
  uploadedByUserId: string;
  uploadedAt: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: TicketStatusValue;
  priority: TicketPriorityValue;
  assignedToUserId: string | null;
  createdByUserId: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  closedAt: string | null;
  history: TicketHistory[];
  attachments: TicketAttachment[];
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/** Resposta de GET /api/tickets/stats (objeto anônimo -> camelCase). */
export interface TicketStats {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  closed: number;
}

export interface CreateTicketPayload {
  title: string;
  description: string;
  priority: TicketPriorityValue;
}

export interface UpdateTicketPayload {
  title?: string;
  description?: string;
  status?: TicketStatusValue;
  priority?: TicketPriorityValue;
}
