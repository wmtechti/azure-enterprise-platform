import { API_BASE } from '../services/api';
import { CLOUD_PLATFORM } from '../config/cloud';

export default function ArchitecturePage() {
  const clouds = [
    {
      name: 'Microsoft Azure',
      repo: 'wmtechti/azure-enterprise-platform',
      badge: 'Container Apps',
      stripe: 'stat-stripe-blue',
      items: [
        'Compute: Azure Container Apps',
        'Registry: Azure Container Registry (ACR)',
        'Secrets: Azure Key Vault + Managed Identity',
        'DB: PostgreSQL Flexible Server (enable_managed_db)',
      ],
    },
    {
      name: 'Amazon Web Services',
      repo: 'wmtechti/aws-enterprise-platform',
      badge: 'ECS Fargate',
      stripe: 'stat-stripe-orange',
      items: [
        'Compute: ECS Fargate + Application Load Balancer',
        'Registry: Amazon ECR',
        'Secrets: AWS Secrets Manager + IAM Roles',
        'DB: Amazon RDS PostgreSQL (enable_managed_db)',
      ],
    },
    {
      name: 'Google Cloud Platform',
      repo: 'wmtechti/gcp-enterprise-platform',
      badge: 'Cloud Run v2',
      stripe: 'stat-stripe-purple',
      items: [
        'Compute: Cloud Run v2 (serverless containers)',
        'Registry: Artifact Registry',
        'Secrets: GCP Secret Manager + Service Account',
        'DB: Cloud SQL PostgreSQL (enable_managed_db)',
      ],
    },
    {
      name: 'VPS Demo (FinOps)',
      repo: 'deploy/stack-vps.yaml',
      badge: 'Docker Swarm',
      stripe: 'stat-stripe-accent',
      items: [
        'Compute: Docker Swarm + Traefik Reverse Proxy',
        'TLS: HTTPS automático (Let’s Encrypt)',
        'Host: servicedesk.maldonadopro.com',
        'DB: PostgreSQL 16 em container (custo zero cloud)',
      ],
    },
  ];

  const costScenarios = [
    {
      scenario: 'Demo / Portfólio (VPS Swarm)',
      flag: 'Container DB',
      compute: 'Docker Swarm + Traefik',
      database: 'PostgreSQL 16 (container)',
      cost: '~$0 extra / mês',
      bestFor: 'Demos ao vivo, entrevistas e validação funcional',
    },
    {
      scenario: 'Cloud Econômico (Dev / Homolog)',
      flag: 'enable_managed_db = false',
      compute: 'Container Apps / Fargate / Cloud Run',
      database: 'PostgreSQL em container',
      cost: '~$15 – $30 / mês',
      bestFor: 'Ambientes de teste com escala sob demanda (scale-to-zero)',
    },
    {
      scenario: 'Cloud Produção (Enterprise)',
      flag: 'enable_managed_db = true',
      compute: 'Compute gerenciado + Autoscaling',
      database: 'Flexible Server / RDS / Cloud SQL',
      cost: '~$65 – $120 / mês',
      bestFor: 'Produção com backups automáticos, SSL e alta disponibilidade',
    },
  ];

  const roiCards = [
    {
      title: 'Zero Vendor Lock-in',
      value: '3 Nuvens + VPS',
      desc: 'Mesma imagem Docker e mesma API .NET 8 rodando em Azure, AWS, GCP ou Swarm sem reescrever código.',
    },
    {
      title: 'Economia FinOps em Demo/Dev',
      value: 'até 80%',
      desc: 'Alternando enable_managed_db=false, elimina-se o custo fixo de banco gerenciado fora de produção.',
    },
    {
      title: 'Velocidade de Entrega (AI-SDD)',
      value: 'Fases curtas',
      desc: 'Especificação por fases + validação automática (xUnit, Vite, Terraform) reduzem semanas para horas.',
    },
    {
      title: 'Segurança por Padrão',
      value: 'Zero segredos',
      desc: 'Credenciais isoladas em Key Vault / Secrets Manager / Secret Manager + autenticação JWT Bearer.',
    },
  ];

  const aiPillars = [
    {
      title: '1. Engenharia Orientada a Especificação (AI-SDD)',
      desc: 'Implementação estruturada por fases verificáveis (Backend .NET 8 → Frontend Dashboard Shell → Terraform Multi-Cloud → Deploy VPS) com validação contínua.',
    },
    {
      title: '2. Orquestração Multi-LLM & FinOps',
      desc: 'Roteamento inteligente de modelos (OmniRoute + HubLLM) separando lógica de negócio em LLMs econômicas e revisão dedicada de UI/UX e segurança.',
    },
    {
      title: '3. Qualidade & CI/CD Automatizado',
      desc: 'Testes unitários xUnit, compilação TypeScript + Vite, validação de imagens Docker e checagem Terraform (fmt/validate) automatizadas no GitHub Actions.',
    },
    {
      title: '4. Governança & Rastreabilidade',
      desc: 'Documentação viva com AUTORIA_IA.md, DIARIO_DESENVOLVIMENTO.md, PENDENCIAS.md e Swagger OAS 2.0 com endpoints de seed/clear para demonstração imediata.',
    },
  ];

  const repos = [
    {
      name: 'wmtechti/azure-enterprise-platform',
      tag: 'Service Desk · Azure',
      url: 'https://github.com/wmtechti/azure-enterprise-platform',
      desc: 'Implementação Azure Container Apps + ACR + Key Vault + PostgreSQL Flexible Server.',
    },
    {
      name: 'wmtechti/aws-enterprise-platform',
      tag: 'Service Desk · AWS',
      url: 'https://github.com/wmtechti/aws-enterprise-platform',
      desc: 'Mesma aplicação portada para AWS ECS Fargate + ALB + ECR + RDS PostgreSQL.',
    },
    {
      name: 'wmtechti/gcp-enterprise-platform',
      tag: 'Service Desk · GCP',
      url: 'https://github.com/wmtechti/gcp-enterprise-platform',
      desc: 'Mesma aplicação portada para Google Cloud Run v2 + Artifact Registry + Cloud SQL.',
    },
    {
      name: 'wmtechti/crm-enterprise-platform',
      tag: 'CRM Monorepo · Multi-Cloud',
      url: 'https://github.com/wmtechti/crm-enterprise-platform',
      desc: 'Monorepo CRM Multi-Cloud irmão (.NET 8 + React + Kanban + i18n 30 idiomas) ao vivo em crm.maldonadopro.com.',
    },
  ];

  return (
    <div className="arch-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Arquitetura &amp; Bastidores</h1>
          <p className="page-sub">
            Engenharia de Software Assistida por IA · Portabilidade Multi-Cloud (Azure, AWS, GCP) · Alvo atual:{' '}
            <code>{CLOUD_PLATFORM.badge}</code>
          </p>
        </div>
        <div className="page-actions">
          <a
            href="https://github.com/wmtechti/azure-enterprise-platform"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            GitHub Azure ↗
          </a>
          <a href={`${API_BASE}/swagger`} target="_blank" rel="noopener noreferrer" className="btn">
            Swagger API ↗
          </a>
        </div>
      </div>

      <article className="ws-card">
        <div className="ws-card-stripe stat-stripe-accent" />
        <div className="ws-card-body">
          <div className="arch-badges-row">
            <span className="arch-pill">.NET 8 Web API</span>
            <span className="arch-pill">React + TypeScript</span>
            <span className="arch-pill">PostgreSQL 16</span>
            <span className="arch-pill">Terraform Multi-Cloud</span>
            <span className="arch-pill">Dashboard Shell</span>
            <span className="arch-pill">Swagger OAS 2.0</span>
          </div>
          <h2 className="ws-name" style={{ marginTop: 10 }}>
            Visão Executiva para Avaliação Técnica
          </h2>
          <p className="arch-lead">
            Construí o mesmo Service Desk em .NET 8 + React + PostgreSQL portável para Azure, AWS e GCP via Docker e
            Terraform, sem vendor lock-in — usando Managed Identity / IAM / Secret Manager para segurança e a flag{' '}
            <code>enable_managed_db</code> para alternar entre banco econômico em ambiente de demo e banco gerenciado em
            produção.
          </p>
        </div>
      </article>

      <section className="arch-section">
        <h2 className="section-heading">Arquitetura da Solução (Fluxo End-to-End)</h2>
        <p className="section-sub">
          Separação limpa em camadas (Api → Core → Infrastructure), proxy same-origin e portabilidade Multi-Cloud.
        </p>
        <div className="arch-diagram-card">
          <svg viewBox="0 0 920 220" className="arch-svg" role="img" aria-label="Arquitetura Service Desk Multi-Cloud">
            <defs>
              <marker
                id="sd-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#58a6ff" />
              </marker>
            </defs>

            <rect x="16" y="34" width="185" height="96" rx="10" fill="#0d1117" stroke="#58a6ff" strokeWidth="1.5" />
            <text x="108" y="64" textAnchor="middle" fill="#e6edf3" fontSize="13" fontWeight="700">
              React SPA
            </text>
            <text x="108" y="84" textAnchor="middle" fill="#8b949e" fontSize="11">
              Dashboard Shell + Chamados
            </text>
            <text x="108" y="102" textAnchor="middle" fill="#3fb950" fontSize="10.5">
              JWT Auth · Filtros · Status
            </text>

            <line x1="201" y1="82" x2="245" y2="82" stroke="#58a6ff" strokeWidth="2" markerEnd="url(#sd-arrow)" />

            <rect x="249" y="34" width="185" height="96" rx="10" fill="#0d1117" stroke="#a371f7" strokeWidth="1.5" />
            <text x="341" y="64" textAnchor="middle" fill="#e6edf3" fontSize="13" fontWeight="700">
              Edge &amp; Proxy
            </text>
            <text x="341" y="84" textAnchor="middle" fill="#8b949e" fontSize="11">
              Traefik TLS + Nginx
            </text>
            <text x="341" y="102" textAnchor="middle" fill="#a371f7" fontSize="10.5">
              /api · /swagger · /health
            </text>

            <line x1="434" y1="82" x2="478" y2="82" stroke="#58a6ff" strokeWidth="2" markerEnd="url(#sd-arrow)" />

            <rect x="482" y="34" width="200" height="96" rx="10" fill="#0d1117" stroke="#3fb950" strokeWidth="1.5" />
            <text x="582" y="64" textAnchor="middle" fill="#e6edf3" fontSize="13" fontWeight="700">
              .NET 8 Web API
            </text>
            <text x="582" y="84" textAnchor="middle" fill="#8b949e" fontSize="11">
              Api → Core → Infrastructure
            </text>
            <text x="582" y="102" textAnchor="middle" fill="#3fb950" fontSize="10.5">
              OAS 2.0 · Seed Demo · xUnit
            </text>

            <line x1="682" y1="82" x2="726" y2="82" stroke="#58a6ff" strokeWidth="2" markerEnd="url(#sd-arrow)" />

            <rect x="730" y="34" width="174" height="96" rx="10" fill="#0d1117" stroke="#f0883e" strokeWidth="1.5" />
            <text x="817" y="64" textAnchor="middle" fill="#e6edf3" fontSize="13" fontWeight="700">
              PostgreSQL 16
            </text>
            <text x="817" y="84" textAnchor="middle" fill="#8b949e" fontSize="11">
              EF Core + Npgsql
            </text>
            <text x="817" y="102" textAnchor="middle" fill="#f0883e" fontSize="10.5">
              enable_managed_db
            </text>

            <rect x="16" y="156" width="888" height="46" rx="8" fill="#0d1117" stroke="#30363d" strokeWidth="1" />
            <text x="460" y="184" textAnchor="middle" fill="#c9d1d9" fontSize="11.5">
              Mesma base portável para: Azure Container Apps | AWS ECS Fargate | GCP Cloud Run | Docker Swarm VPS
            </text>
          </svg>
        </div>
      </section>

      <section className="arch-section">
        <h2 className="section-heading">Portabilidade Multi-Cloud &amp; FinOps</h2>
        <p className="section-sub">
          Três repositórios públicos dedicados no GitHub + deploy econômico de demonstração em VPS.
        </p>
        <div className="arch-grid-4">
          {clouds.map((cl) => (
            <article key={cl.name} className="ws-card">
              <div className={`ws-card-stripe ${cl.stripe}`} />
              <div className="ws-card-body">
                <div className="arch-card-head">
                  <h3 className="ws-name">{cl.name}</h3>
                  <span className="arch-pill">{cl.badge}</span>
                </div>
                <code className="arch-path">{cl.repo}</code>
                <ul className="arch-list">
                  {cl.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
        <div className="arch-finops-banner">
          <strong>FinOps (enable_managed_db):</strong> quando <code>false</code>, sobe PostgreSQL em container de baixo
          custo para demonstrações; quando <code>true</code>, provisiona banco gerenciado (Flexible Server / RDS / Cloud
          SQL) com backups e alta disponibilidade.
        </div>
      </section>

      <section className="arch-section">
        <h2 className="section-heading">Painel de Custo / Benefício &amp; FinOps</h2>
        <p className="section-sub">
          Comparativo de custo estimado mensal por cenário e retorno técnico/financeiro da arquitetura Multi-Cloud.
        </p>
        <div className="arch-grid-4">
          {roiCards.map((rc) => (
            <article key={rc.title} className="ws-card">
              <div className="ws-card-stripe stat-stripe-accent" />
              <div className="ws-card-body">
                <div className="stat-label">{rc.title}</div>
                <div className="arch-roi-val">{rc.value}</div>
                <p className="arch-desc">{rc.desc}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="table-wrap">
          <table className="tickets-table">
            <thead>
              <tr>
                <th>Cenário</th>
                <th>Flag FinOps</th>
                <th>Compute</th>
                <th>Banco de Dados</th>
                <th>Custo Estimado</th>
                <th>Indicação</th>
              </tr>
            </thead>
            <tbody>
              {costScenarios.map((cs) => (
                <tr key={cs.scenario}>
                  <td>
                    <strong>{cs.scenario}</strong>
                  </td>
                  <td>
                    <code>{cs.flag}</code>
                  </td>
                  <td>{cs.compute}</td>
                  <td>{cs.database}</td>
                  <td>
                    <strong style={{ color: '#3fb950' }}>{cs.cost}</strong>
                  </td>
                  <td>{cs.bestFor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="arch-section">
        <h2 className="section-heading">Engenharia de Software Assistida por IA (Bastidores)</h2>
        <p className="section-sub">
          Como arquitetura, automação e governança garantem velocidade sem abrir mão de qualidade.
        </p>
        <div className="arch-grid-2">
          {aiPillars.map((p) => (
            <article key={p.title} className="ws-card">
              <div className="ws-card-stripe stat-stripe-blue" />
              <div className="ws-card-body">
                <h3 className="ws-name">{p.title}</h3>
                <p className="arch-desc">{p.desc}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="arch-section">
        <h2 className="section-heading">Ecossistema Multi-Repo no GitHub</h2>
        <p className="section-sub">Clique em qualquer repositório para auditar código, Terraform e pipelines CI/CD.</p>
        <div className="arch-grid-2">
          {repos.map((r) => (
            <a
              key={r.name}
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ws-card arch-repo-link"
            >
              <div className="ws-card-stripe stat-stripe-purple" />
              <div className="ws-card-body">
                <div className="arch-card-head">
                  <h3 className="ws-name">{r.name} ↗</h3>
                  <span className="arch-pill">{r.tag}</span>
                </div>
                <p className="arch-desc">{r.desc}</p>
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
