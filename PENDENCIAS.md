# PENDENCIAS.md — Fase 1: Azure Enterprise Platform

Checklist das sub-atividades da Fase 1. Atualizar a cada sub-atividade concluída.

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

- [ ] **Sub-atividade 5 — GitHub Actions + README.md**
  - [ ] `.github/workflows/ci.yml`
  - [ ] `.github/workflows/infra-apply.yml`
  - [ ] `.github/workflows/infra-destroy.yml`
  - [ ] `.github/workflows/deploy.yml`
  - [ ] `README.md` completo (Escopo e Contexto, diagrama Mermaid, instruções locais, lista exata dos GitHub Secrets)
  - [ ] Commit + push `main` e verificar `gh run list` do `ci.yml`

---

## Próxima ação
Iniciar Sub-atividade 5 — GitHub Actions + README.md (workflows `ci.yml`, `infra-apply.yml`, `infra-destroy.yml`, `deploy.yml`).
