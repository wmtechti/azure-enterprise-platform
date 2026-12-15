# DIARIO_DESENVOLVIMENTO.md

## 2026-12-15 — Início da Fase 1: Azure Enterprise Platform

**Contexto:** Inicialização do repositório público `wmtechti/azure-enterprise-platform` para o portfólio Multi-Cloud de Waldemar Maldonado (wmtechti). Branch `main` em `/home/wmaldonado/lab/agents/azure-enterprise-platform`.

**O que foi feito:** Criação dos arquivos de scaffold e governança da Sub-atividade 1:
- `.gitignore` — exclusões padrão (node_modules, build outputs, .env, terraform state, logs, IDE, OS)
- `.env.example` — template de variáveis de ambiente (DB, JWT, Azure, Key Vault, App Insights, Storage, Frontend, Feature Flags)
- `AUTORIA_IA.md` — registro de autoria IA (Claude Code via OmniRoute + orquestração Antigravity, modelo nvidia/nemotron-3-ultra-550b-a55b)
- `PENDENCIAS.md` — checklist completo das 5 sub-atividades da Fase 1
- `DIARIO_DESENVOLVIMENTO.md` — este diário

**Decisões:** Estrutura baseada nas regras do portfólio (DIARIO-CONVENTION.md, STATUS.md, VPS-OVERVIEW.md). Repositório público desde o início — zero segredos no código, apenas `.env.example` e GitHub Secrets.

**Próximo passo:** Commit + push `main` para concluir Sub-atividade 1 e iniciar Sub-atividade 2 (Backend .NET 8 + xUnit).

---

## 2026-12-15 — Sub-atividade 2: Backend .NET 8 + xUnit Concluída

**Contexto:** Criação da API Service Desk / Gestão de Chamados em `backend/` usando .NET 8 Web API.

**O que foi feito:**
- **Estrutura do projeto:** Solution com 4 projetos (ServiceDesk.Api, ServiceDesk.Core, ServiceDesk.Infrastructure, ServiceDesk.Tests)
- **ServiceDesk.Core:** Entidades (Ticket, TicketHistory, TicketAttachment, User), Enums (TicketStatus, TicketPriority), Interfaces de repositório, DTOs
- **ServiceDesk.Infrastructure:** EF Core DbContext com PostgreSQL (Npgsql), Repositórios, Serviços (JWT Token, Password Hasher, Ticket Service, Auth Service)
- **ServiceDesk.Api:** Controllers (AuthController, TicketsController), Program.cs com Swagger, JWT Auth, Health Checks, DI
- **ServiceDesk.Tests:** 15 testes xUnit com FluentAssertions (7 TicketServiceTests + 8 AuthServiceTests) — TODOS PASSANDO

**Tecnologias:** .NET 8, EF Core 8.0.8, Npgsql 8.0.4, Swashbuckle 6.6.2, JWT Bearer 8.0.8, BCrypt.Net-Next 4.0.3, xUnit 2.5.3, FluentAssertions 6.12.0, EF Core InMemory para testes

**Validação:** `dotnet test` executado via container `mcr.microsoft.com/dotnet/sdk:8.0` — 15 testes passando, 0 falhas.

**Decisões:** Arquitetura limpa (Clean Architecture) com separação Core/Infrastructure/API. In-memory DB para testes. Seed de usuário admin padrão. Health check com NpgSql.

**Próximo passo:** Iniciar Sub-atividade 3 — Frontend React + Docker Compose.
---

## 2026-12-15 — Sub-atividade 3: Frontend React + Docker Compose Concluída

**Contexto:** Continuação Fase 1 — validar frontend e containerizar backend+frontend+Postgres localmente.

**O que foi feito:** `frontend/` React+Vite+TS com shell mínima (rotas `/`, `/tickets`, `/login` placeholders, status via `VITE_API_BASE_URL/health`); `backend/Dockerfile` e `frontend/Dockerfile` multi-stage (frontend via nginx com SPA fallback); `docker-compose.yml` na raiz (db `postgres:16-alpine` + healthcheck, backend `:5000`, frontend `:5173`); `.dockerignore` raiz/backend/frontend; `.gitignore` corrigido (`bin/`, `obj/`).

**Decisões:** `EnsureCreated()` no startup (sem migrations na Fase 1 — migrations na Fase 2) gated pelo healthcheck do db; `UseHttpsRedirection` só em Development (container é HTTP puro em Production, senão 307 quebra `/health`; Swagger some em Production — aceitável); compose usa `ConnectionStrings__DefaultConnection` (env `DATABASE_URL` sozinha não mapeia p/ `GetConnectionString`); `VITE_API_BASE_URL` é build-time (`http://localhost:5000`).

**Validação:** `npm run build` OK (via `node:22-alpine`: `tsc -b && vite build`, 83 módulos); `docker compose up --build -d` → `curl localhost:5000/health` = 200 `Healthy`, `localhost:5173/` e `/tickets` = 200; `docker compose down` OK.

**Pendência:** Sub-atividade 4 — Terraform Azure em `infra/terraform/`.

---

## 2026-12-15 — Sub-atividade 4: Terraform Azure Concluída

**Contexto:** Continuação Fase 1 — infra Azure declarativa em `infra/terraform/` (azurerm `~> 4.0`, Terraform `>= 1.9`).

**O que foi feito:** `main.tf` (provider + backend azurerm parcial + RG + locals), `variables.tf`, `outputs.tf`, `keyvault.tf`, `storage.tf`, `monitoring.tf`, `app.tf`, `database.tf`, `terraform.tfvars.example`, `README.md`, `.gitignore` local e `.terraform.lock.hcl` (provider 4.81.0). Recursos: RG, ACR (Basic), Service Plan Linux B1, Linux Web App do backend com imagem do ACR (`ASPNETCORE_URLS`/`WEBSITES_PORT=8080`, `ConnectionStrings__DefaultConnection`), Key Vault, Storage + container `attachments`, Log Analytics (30d) + App Insights.

**Decisões:** DB toggle `enable_managed_db=false` (padrão): `external_database_url` vai para o Key Vault (secret `external-database-url`) e chega ao app via referência `@Microsoft.KeyVault(...)` com managed identity system-assigned + access policies; `true` cria Flexible Server 16/B1ms e monta a connection string. ACR `admin_enabled=true` é caveat Fase 1 (o Web App custom-Docker exige credencial de registry) — TODO Fase 2: pull via managed identity e rotacionar. Firewall `0.0.0.0-0.0.0.0` + `public_network_access_enabled=true` só-dev (TODO Fase 2 restringir via VNet). Purge protection off para destroy fácil na Fase 1. `.terraform.lock.hcl` passa a ser commitado (decisão registrada: removeu-se a linha `**/.terraform.lock.hcl` do `.gitignore` raiz e adicionaram-se ignores de `*.tfvars`/overrides — antes ausentes, risco em repo público).

**Validação:** `init -backend=false` OK (azurerm v4.81.0, lock file criado); `fmt -check` limpo; `validate` = `Success! The configuration is valid.` (após corrigir um ciclo real web_app ↔ access_policy via `depends_on`, removido — referência Key Vault resolve em runtime). Tudo via `hashicorp/terraform:1.9` com `-u $(id -u):$(id -g)` (mount gravável pelo usuário).

**Próximo passo:** Sub-atividade 5 — GitHub Actions + README.md. Sem `apply` real nesta fase (sem credenciais/subscription — só validação local).

---

## 2026-12-15 — Sub-atividade 5: GitHub Actions + README.md Concluída (Fase 1 fechada)

**Contexto:** Última sub-atividade da Fase 1 — CI/CD e documentação raiz, sem nenhum apply/deploy real em Azure.

**O que foi feito:** `.github/workflows/ci.yml` (backend `dotnet test`, frontend `npm ci`+build, build das 2 imagens sem push, `terraform fmt/init -backend=false/validate`), `infra-apply.yml` (manual, plan sempre, apply só com input, backend parcial via vars `TFSTATE_*`), `infra-destroy.yml` (manual, exige digitar `destroy`), `deploy.yml` (manual/tag `v*`: push das imagens ao ACR, `az webapp config container set` no backend + restart + smoke `/health`; frontend só push — sem Web App na Fase 1) e `README.md` raiz completo (Escopo e Contexto, Mermaid, run local, infra/bootstrap, lista exata de GitHub Secrets/Variables conferida por grep contra os workflows).

**Decisões:** secrets só nos workflows manuais (CI sem credencial Azure); tfstate via GitHub Variables não-secretas; lint do frontend fora do CI gate na Fase 1.

**Pendências:** nenhuma técnica da Fase 1 — primeiro apply real depende de bootstrap Azure + secrets (decisão/custo do Waldemar, registrada em `DECISOES-PENDENTES.md`). Próximos passos Fase 2 no README raiz.

---

## 2026-12-15 — Pós-Fase 1: CORS + Frontend Service Desk completo

**Contexto:** O backend não tinha CORS (a SPA em `:5173`/`:3000` era bloqueada pelo navegador) e o frontend era só placeholder de rotas. Pedido: corrigir o CORS e entregar uma interface Service Desk completa, conectada à API real, apresentável para portfólio/prints.

**O que foi feito:** CORS no `Program.cs` (policy `ServiceDeskCors`, `UseCors` antes da auth; origens `:5173`/`:3000` + env `CORS_ALLOWED_ORIGINS`, `*` só demo) e compose/`.env.example` alinhados; frontend refeito (tipos da API real — enums numéricos 1–4 e camelCase pois não há `JsonStringEnumConverter` —, `services/api.ts` com token no `localStorage`, `AuthContext` com revalidação em `/api/auth/me`, header com badge `/health` saudável, Login/Criar Conta, Painel com stats, Chamados com busca/filtro/modal de novo chamado/detalhes com histórico e troca de status/prioridade, delete só Admin). Corrigido também o hash do admin seed, que não batia com `Admin@123`.

**Validação:** `dotnet test` 15/15 (container SDK 8.0); `npm run build` limpo; `docker compose up --build -d` com `/health` 200 + `Access-Control-Allow-Origin`, preflight 204, `:5173` 200 nas 3 rotas e fluxo register→login→POST/PUT/GET tickets→stats (DELETE 403 User/204 Admin). Stack deixado rodando para teste manual.

**Pendências:** nenhuma nesta frente — Fase 2 (apply Azure, migrations EF) segue no `README.md`.
