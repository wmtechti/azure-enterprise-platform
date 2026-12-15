import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link, Route, Routes } from 'react-router-dom'
import './App.css'

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000'

type HealthState = 'checking' | 'ok' | 'error'

function useApiHealth() {
  const [state, setState] = useState<HealthState>('checking')
  useEffect(() => {
    let cancelled = false
    axios
      .get(`${API_BASE}/health`, { timeout: 5000 })
      .then(() => {
        if (!cancelled) setState('ok')
      })
      .catch(() => {
        if (!cancelled) setState('error')
      })
    return () => {
      cancelled = true
    }
  }, [])
  return state
}

function Home() {
  const health = useApiHealth()
  return (
    <main>
      <h1>Service Desk</h1>
      <p>Gestão de Chamados — Fase 1</p>
      <p>
        API: <strong>{API_BASE}</strong> — status:{' '}
        {health === 'checking' ? 'verificando…' : health === 'ok' ? 'Healthy' : 'indisponível'}
      </p>
      <nav>
        <Link to="/tickets">Chamados</Link> · <Link to="/login">Login</Link>
      </nav>
    </main>
  )
}

function Tickets() {
  return (
    <main>
      <h1>Chamados</h1>
      <p>Lista de chamados (placeholder — CRUD completo na Fase 2).</p>
      <p>
        <Link to="/">← Voltar</Link>
      </p>
    </main>
  )
}

function Login() {
  return (
    <main>
      <h1>Login</h1>
      <p>Autenticação JWT (placeholder — Sub-atividade futura).</p>
      <p>
        <Link to="/">← Voltar</Link>
      </p>
    </main>
  )
}

export default function App() {
  return (
    <div className="app-shell">
      <header>Service Desk</header>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/tickets" element={<Tickets />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </div>
  )
}
