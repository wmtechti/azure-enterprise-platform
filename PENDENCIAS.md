# PENDENCIAS.md — Fase 1: Azure Enterprise Platform ✅ CONCLUÍDA

Checklist das sub-atividades da Fase 1. Atualizar a cada sub-atividade concluída.

**Status Fase 1: CONCLUÍDA** (Sub1–5). Nenhuma pendência técnica aberta da Fase 1. Primeiro `apply` real em Azure depende de bootstrap do state + GitHub Secrets/Variables (decisão/custo do Waldemar — ver `infra-docs/DECISOES-PENDENTES.md` e o `README.md` raiz).

## Sub-atividades

- [x] **Sub-atividade 1 — Scaffold & Governança** (CONCLUÍDO)
  - [x] `.gitignore`
  - [x] `.env.example`
  - [x] `AUTORIA_IA.md` (registrando `claude-nemotron` via OmniRoute + orquestração Antigravity)
  - [x] `PENDENCIAS.md`
  - [x] `DIARIO_DESENVOLVIMENTO.md`
  - [x] Commit + push `main`

- [x] **Sub-atividade 2 — Backend .NET 8 + xUnit** (CONCLUÍDO)
  - [x] API Service Desk / Gestão de Chamados em `backend/`
  - [x] .NET 8 Web API, EF Core + Npgsql PostgreSQL
  - [x] Swagger/OpenAPI
  - [x] JWT Authentication
  - [x] CRUD Chamados + Histórico + Anexos (abstraídos)
  - [x] Endpoint `/health` testando DB
  - [x] Projeto de testes `xUnit`
  - [x] Validar `dotnet test` via container `mcr.microsoft.com/dotnet/sdk:8.0` (15 testes passando)
  - [x] Atualizar `PENDENCIAS.md` + `DIARIO_DESENVOLVIMENTO.md` + commit + push

- [x] **Sub-atividade 3 — Frontend React + Docker Compose** (CONCLUÍDO)
  - [x] `frontend/` (React + Vite + TypeScript)
  - [x] `backend/Dockerfile` (multi-stage)
  - [x] `frontend/Dockerfile` (multi-stage)
  - [x] `docker-compose.yml` com PostgreSQL
  - [x] Subir `docker compose up --build -d`
  - [x] Testar `/health` (`200 OK`)
  - [x] `docker compose down`
  - [x] Atualizar `PENDENCIAS.md` + `DIARIO_DESENVOLVIMENTO.md` + commit + push

- [x] **Sub-atividade 4 — Terraform Azure em `infra/terraform/`** (CONCLUÍDO)
  - [x] `azurerm_resource_group`
  - [x] `azurerm_container_registry`
  - [x] `azurerm_service_plan`
  - [x] `azurerm_linux_web_app`
  - [x] `azurerm_key_vault`
  - [x] `azurerm_storage_account`
  - [x] `azurerm_application_insights` + Log Analytics
  - [x] Variável `enable_managed_db` (padrão `false`, usando `external_database_url` via Key Vault)
  - [x] Quando `true`, criar `azurerm_postgresql_flexible_server`
  - [x] Validar `terraform fmt -check` e `terraform validate` via container `hashicorp/terraform:1.9` (`init -backend=false` OK, azurerm 4.81.0)
  - [x] Atualizar `PENDENCIAS.md` + `DIARIO_DESENVOLVIMENTO.md` + commit + push

- [x] **Sub-atividade 5 — GitHub Actions + README.md** (CONCLUÍDO)
  - [x] `.github/workflows/ci.yml`
  - [x] `.github/workflows/infra-apply.yml`
  - [x] `.github/workflows/infra-destroy.yml`
  - [x] `.github/workflows/deploy.yml`
  - [x] `README.md` completo (Escopo e Contexto, diagrama Mermaid, instruções locais, lista exata dos GitHub Secrets)
  - [x] Commit + push `main` e verificar `gh run list` do `ci.yml`

---

## Próxima ação
Fase 1 concluída — nenhuma pendência técnica aberta. Próximos passos da Fase 2 listados no `README.md` raiz (primeiro apply real após bootstrap/secrets, migrations EF, Web App do frontend, restringir firewall, ACR via managed identity).

---

## Pós-Fase 1 — CORS + Frontend Service Desk completo (2026-12-15) ✅ CONCLUÍDO

- [x] **CORS no backend** (`Program.cs`): policy `ServiceDeskCors` com `AddCors`/`UseCors` antes de `UseAuthentication`/`UseAuthorization`; origens padrão `http://localhost:5173` + `http://localhost:3000`, extras via env `CORS_ALLOWED_ORIGINS` (vírgula, `*` só demo local); `docker-compose.yml` + `.env.example` atualizados; `dotnet test` OK (15/15, container `mcr.microsoft.com/dotnet/sdk:8.0`)
- [x] **Frontend completo** (`frontend/src/`): rotas `/` (painel), `/login` (login/criar conta JWT), `/tickets` (protegida) — header com badge `/health`, usuário logado e Sair; cards de resumo (`/api/tickets/stats`), busca + filtro por status, novo chamado (modal), detalhes/histórico, alteração de status/prioridade e exclusão (Admin); tipos espelhando os DTOs reais (enums numéricos 1–4, camelCase); `npm run build` OK (94 módulos)
- [x] **Bug pré-existente corrigido:** hash BCrypt do admin seed (`admin@servicedesk.local` / `Admin@123`) não correspondia à senha documentada (login 401) — seed corrigido em `ServiceDeskDbContext.cs` (atenção: DB já existente via `EnsureCreated` não reaplica `HasData`; volume local foi recriado)
- [x] **Validação E2E** (`docker compose up --build -d`, stack **deixado rodando**): `curl -H "Origin: http://localhost:5173" :5000/health` → `200` + `Access-Control-Allow-Origin`; preflight `OPTIONS` → `204`; `GET :5173/`, `/tickets`, `/login` → `200`; fluxo register → login → `POST/PUT/GET /api/tickets` + `/stats` OK; DELETE `403` (User) / `204` (Admin); login inválido/sem token → `401`

### Próxima ação
Stack local rodando em `http://localhost:5173` (API `:5000`) para teste manual/prints. Pendências restantes seguem as da Fase 2 no `README.md` raiz (apply real em Azure após bootstrap/secrets, migrations EF, Web App do frontend).
