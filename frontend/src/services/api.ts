import axios from 'axios';
import type {
  AuthResponse,
  CreateTicketPayload,
  PagedResult,
  Ticket,
  TicketStats,
  UpdateTicketPayload,
  User,
} from '../types/api';

export const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:5000';

const TOKEN_KEY = 'sd_token';

export const tokenStore = {
  get(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token: string) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      // localStorage indisponível: a sessão vale só em memória.
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      // idem
    }
  },
};

const api = axios.create({ baseURL: API_BASE, timeout: 10000 });

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Extrai uma mensagem legível (pt-BR) de qualquer erro de chamada à API. */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return 'Não foi possível conectar à API. Verifique se o backend está no ar e tente novamente.';
    }
    const data = error.response.data as { message?: string; title?: string } | undefined;
    return data?.message ?? data?.title ?? fallback;
  }
  return fallback;
}

export async function checkHealth(signal?: AbortSignal): Promise<boolean> {
  try {
    const { status } = await axios.get(`${API_BASE}/health`, { timeout: 4000, signal });
    return status >= 200 && status < 300;
  } catch {
    return false;
  }
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/api/auth/login', { email, password });
  return data;
}

export async function register(fullName: string, email: string, password: string): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/api/auth/register', { email, password, fullName });
  return data;
}

export async function fetchCurrentUser(): Promise<User> {
  const { data } = await api.get<User>('/api/auth/me');
  return data;
}

export async function fetchTickets(page = 1, pageSize = 100): Promise<PagedResult<Ticket>> {
  const { data } = await api.get<PagedResult<Ticket>>('/api/tickets', { params: { page, pageSize } });
  return data;
}

export async function fetchTicketStats(): Promise<TicketStats> {
  const { data } = await api.get<TicketStats>('/api/tickets/stats');
  return data;
}

export async function createTicket(payload: CreateTicketPayload): Promise<Ticket> {
  const { data } = await api.post<Ticket>('/api/tickets', payload);
  return data;
}

export async function updateTicket(id: string, payload: UpdateTicketPayload): Promise<Ticket> {
  const { data } = await api.put<Ticket>(`/api/tickets/${id}`, payload);
  return data;
}

export async function deleteTicket(id: string): Promise<void> {
  await api.delete(`/api/tickets/${id}`);
}
