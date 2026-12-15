import { useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../services/api';

type Mode = 'login' | 'register';

export default function LoginPage() {
  const { isAuthenticated, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/tickets';

  const [mode, setMode] = useState<Mode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to={from} replace />;

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
  };

  const fillDemo = () => {
    setMode('login');
    setEmail('admin@servicedesk.local');
    setPassword('Admin@123');
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        await register(fullName.trim(), email.trim(), password);
      }
      navigate(from, { replace: true });
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          mode === 'login'
            ? 'Não foi possível entrar. Confira o e-mail e a senha.'
            : 'Não foi possível criar a conta. Tente outro e-mail.',
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="narrow-wrap">
      <section className="ws-card">
        <div className="ws-card-stripe" />
        <div className="ws-card-body">
          <h1 className="page-title">
            {mode === 'login' ? 'Entrar no Service Desk' : 'Criar sua conta'}
          </h1>
          <p className="page-sub">
            {mode === 'login'
              ? 'Acesse o painel de chamados com seu e-mail e senha.'
              : 'Preencha nome, e-mail e senha para começar a abrir chamados.'}
          </p>

          <div className="segmented" role="tablist" aria-label="Entrar ou criar conta">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={mode === 'login' ? 'is-active' : ''}
              onClick={() => switchMode('login')}
            >
              Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={mode === 'register' ? 'is-active' : ''}
              onClick={() => switchMode('register')}
            >
              Criar conta
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate={false}>
            {mode === 'register' && (
              <div className="field">
                <label htmlFor="auth-name">Nome completo</label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  required
                  minLength={2}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ex.: Maria Silva"
                />
              </div>
            )}

            <div className="field">
              <label htmlFor="auth-email">E-mail</label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@empresa.com"
              />
            </div>

            <div className="field">
              <label htmlFor="auth-password">Senha</label>
              <input
                id="auth-password"
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Sua senha"
              />
            </div>

            {error && (
              <p className="alert alert-error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? 'Aguarde…' : mode === 'login' ? 'Entrar' : 'Criar conta e entrar'}
            </button>
          </form>

          <details className="demo-hint">
            <summary>Acesso rápido para demonstração</summary>
            <p>
              Usuário administrador já semeado no banco: <code>admin@servicedesk.local</code> · senha{' '}
              <code>Admin@123</code>.
            </p>
            <button type="button" className="btn btn-ghost btn-sm" onClick={fillDemo}>
              Preencher credenciais demo
            </button>
          </details>
        </div>
      </section>
    </div>
  );
}
