import { useEffect, useState } from 'react';
import { checkHealth } from '../services/api';

export type HealthState = 'checking' | 'ok' | 'error';

/** Verifica GET /health agora e a cada 15s, mantendo o badge do header vivo. */
export function useApiHealth(): HealthState {
  const [state, setState] = useState<HealthState>('checking');

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const poll = async () => {
      const healthy = await checkHealth(controller.signal);
      if (!cancelled) setState(healthy ? 'ok' : 'error');
    };

    void poll();
    const id = window.setInterval(() => void poll(), 15000);
    return () => {
      cancelled = true;
      controller.abort();
      window.clearInterval(id);
    };
  }, []);

  return state;
}
