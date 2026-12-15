# Azure Enterprise Platform (Fase 1)

Plataforma web de **Service Desk / gestão de chamados** demonstrando uma stack completa e moderna em nuvem Microsoft Azure: API .NET 8, frontend React 19 + Vite, PostgreSQL, containerização Docker, infraestrutura declarativa com Terraform e CI/CD com GitHub Actions.

Projeto de portfólio multi-cloud de Waldemar Maldonado (`wmtechti`), construído em 5 sub-atividades (Fase 1): scaffold/governança, backend, frontend + Docker Compose, Terraform Azure e GitHub Actions + este README.

## Escopo e Contexto

- **Escopo/Objetivo:** plataforma corporativa de Service Desk (abertura, acompanhamento e histórico de chamados, anexos e autenticação JWT) como referência de arquitetura Azure — provisionável de forma reproduzível com Terraform, sem nenhum segredo no código.
- **Contexto/Utilidade/Necessidade:** demonstrar, de ponta a ponta, o caminho "código → container → registry → App Service gerenciado por IaC" com segredos via Key Vault e pipelines só manuais para infra/deploy — base reutilizável para outros serviços do portfólio.
- **Stack utilizada:** .NET 8 (EF Core + Npgsql, Swagger/OpenAPI, JWT), React 19 + Vite 8 + TypeScript (nginx), PostgreSQL 16, Docker/Docker Compose, Terraform `>= 1.9` (provedor `azurerm ~> 4.0`), GitHub Actions, Azure (App Service Linux, ACR, Key Vault, Storage, Log Analytics + Application Insights).
- **Banco de dados:** PostgreSQL — toggle `enable_managed_db`: `false` (padrão Fase 1) usa um banco **externo** cuja connection string vai para o Key Vault; `true` cria um **Azure Database for PostgreSQL Flexible Server** gerenciado. Localmente, `docker compose` sobe um `postgres:16-alpine`.
- **Público-alvo:** equipes de TI/suporte que precisam registrar e acompanhar chamados; avaliadores técnicos do portfólio (revisão de arquitetura, IaC e CI/CD).

## Arquitetura

```mermaid
flowchart LR
    User["Usuário (browser)"] --> WebApp["Linux Web App (backend)<br/>imagem Docker do ACR :8080"]
    User -.->|"imagem pronta para Fase 2<br/>(sem Web App própria ainda)"| FE["Frontend React/Vite<br/>nginx (container)"]
    ACR["Azure Container Registry<br/>servicedesk-backend / -frontend"] -->|"docker_image_name<br/>pull com credenciais ACR (Fase 1)"| WebApp
    WebApp --> PG{"PostgreSQL"}
    PG -.->|"enable_managed_db=false<br/>connection string externa"| ExtDB[("Banco externo")]
    PG -.->|"enable_managed_db=true"| Flex[("Flexible Server<br/>Managed DB")]
    KV["Key Vault<br/>secret external-database-url"] -->|"@:Microsoft.KeyVault ref<br/>managed identity"| WebApp
    WebApp --> Storage[("Storage Account<br/>container attachments")]
    WebApp --> AI["Application Insights<br/>+ Log Analytics"]
    FE -->|"VITE_API_BASE_URL/health"| WebApp
```

Fluxo resumido: o browser fala com o frontend (nginx servindo o build Vite); o backend roda como **Linux Web App** a partir da imagem `servicedesk-backend` no **ACR**; a connection string chega por **referência ao Key Vault** (managed identity system-assigned) ou é montada do Flexible Server gerenciado; anexos vão para o container `attachments` do Storage; logs/metricas vão para Log Analytics + Application Insights.

Detalhe de infra em [`infra/terraform/README.md`](infra/terraform/README.md).

## Estrutura do repositório

```
.
├── backend/                 # .NET 8 — ServiceDesk.sln (Api/Core/Infrastructure/Tests, 15 testes xUnit)
│   └── Dockerfile           # build context ./backend (multi-stage)
├── frontend/                # React 19 + Vite 8 + TS (build: tsc -b && vite build)
│   └── Dockerfile           # build context ./frontend (nginx, SPA fallback)
├── infra/terraform/        # Terraform Azure (azurerm ~4.0) — ver infra/terraform/README.md
├── .github/workflows/       # ci.yml, infra-apply.yml, infra-destroy.yml, deploy.yml
├── docker-compose.yml       # db + backend + frontend locais
├── .env.example             # template de variáveis (nunca commitar .env real)
├── PENDENCIAS.md            # checklist de pendências do repo
└── DIARIO_DESENVOLVIMENTO.md
```

## Rodar local

Pré-requisitos: Docker (com Compose v2). Nada de .NET/Node na máquina é necessário.

```sh
cp .env.example .env        # ajuste senhas/JWT se quiser (os defaults do compose já funcionam)
docker compose up --build -d
curl http://localhost:5000/health   # backend (200 Healthy)
# frontend: http://localhost:5173/  (rotas /tickets e /login são placeholders na Fase 1)
docker compose down
```

Serviços: PostgreSQL 16 (`${DB_PORT:-5432}`, volume `pgdata`), backend em `http://localhost:5000` (`:8080` no container), frontend nginx em `http://localhost:5173`.

Alternativas sem Docker:

```sh
# Backend (.NET 8 SDK) — testes usam EF InMemory, sem banco
dotnet restore backend/ServiceDesk.sln
dotnet build -c Release backend/ServiceDesk.sln
dotnet test -c Release backend/ServiceDesk.sln     # 15 testes

# Frontend (Node 22)
cd frontend && npm ci && npm run build            # sem script de testes na Fase 1
```

## Infra Azure (Terraform)

Código em `infra/terraform/` (provedor `azurerm ~> 4.0`, lock `4.81.0`; recursos, variáveis e outputs detalhados no README da pasta). **Nenhum `terraform apply` real foi executado na Fase 1** — só `fmt`/`validate` locais/CI. O primeiro apply real depende do bootstrap abaixo + dos secrets (decisão/custo do Waldemar).

### Bootstrap do remote state (uma vez, antes do primeiro apply)

O backend em `main.tf` é **parcial** (`backend "azurerm" {}` vazio): o storage de state precisa existir antes, e os valores chegam via `-backend-config` (CI) ou flags no `init` local.

```sh
az group create --name rg-tfstate-br --location eastus
az storage account create --resource-group rg-tfstate-br --name sttfstate<aleatorio> --sku Standard_LRS --encryption-services blob
az storage container create --name tfstate --account-name sttfstate<aleatorio>
# Anotar: TFSTATE_RG=rg-tfstate-br, TFSTATE_STORAGE_ACCOUNT=sttfstate<aleatorio>,
#         TFSTATE_CONTAINER=tfstate, TFSTATE_KEY=azure-enterprise-platform.tfstate
```

### Comandos

```sh
cd infra/terraform
cp terraform.tfvars.example terraform.tfvars   # gitignored — nunca commitar valores reais

# Validação sem credenciais (a mesma do CI)
terraform init -backend=false && terraform fmt -check -diff && terraform validate

# Apply real (local, com Azure CLI logado) ou via workflow infra-apply.yml
terraform init -input=false \
  -backend-config="resource_group_name=<TFSTATE_RG>" \
  -backend-config="storage_account_name=<TFSTATE_STORAGE_ACCOUNT>" \
  -backend-config="container_name=<TFSTATE_CONTAINER>" \
  -backend-config="key=<TFSTATE_KEY>"
terraform plan -out=tfplan
terraform apply tfplan
```

- **`enable_managed_db=false` (padrão):** banco externo. `external_database_url` é gravada no Key Vault (secret `external-database-url`) e lida pelo Web App via referência `@Microsoft.KeyVault(...)`.
- **`enable_managed_db=true`:** cria o Flexible Server (16/B1ms) e monta a connection string; exige `db_admin_password`.
- **Outputs úteis:** `acr_login_server`, `backend_url`, `resource_group_name` (ver `outputs.tf`).

Caveats Fase 1 (documentados no código): ACR com `admin_enabled=true` (o Web App custom-Docker exige credencial de registry — Fase 2: pull via managed identity); firewall do Flexible Server `0.0.0.0-0.0.0.0` + acesso público (só dev descartável — **TODO Fase 2 restringir via VNet**); purge protection do Key Vault desligada para facilitar destroy/recreate.

## GitHub Actions

| Workflow | Trigger | Objetivo |
|---|---|---|
| `ci.yml` | `push`/`pull_request` em `main` | Backend: `dotnet restore/build/test` (.NET 8, 15 testes InMemory). Frontend: `npm ci` + `npm run build` (Node 22). Docker: build das duas imagens sem push. Terraform: `fmt -check`, `init -backend=false`, `validate`. |
| `infra-apply.yml` | manual (`workflow_dispatch`) | `plan` sempre; `apply` somente com o input `apply=true`. Input `enable_managed_db` vira `TF_VAR_enable_managed_db`. Environment `production`. |
| `infra-destroy.yml` | manual (`workflow_dispatch`) | Exige digitar exatamente `destroy` no input `confirm` (falha cedo se diferente). `plan -destroy` + apply do plano. |
| `deploy.yml` | manual ou tag `v*` | Build + push das imagens backend/frontend ao ACR, aponta o Web App para a nova imagem backend (`az webapp config container set` + restart) e faz smoke `GET /health`. A imagem do frontend vai pro ACR, mas **sem Web App própria na Fase 1**. |

## GitHub Secrets

Secrets (Settings → Secrets and variables → Actions → **Secrets**):

| Nome | Usado por | Como obter / valor |
|---|---|---|
| `AZURE_CREDENTIALS` | `infra-apply.yml`, `infra-destroy.yml`, `deploy.yml` | JSON completo (todas as linhas) de `az ad sp create-for-rbac --sdk-auth --role Contributor --scopes /subscriptions/<ID>` — um service principal com acesso à subscription. |
| `AZURE_SUBSCRIPTION_ID` | infra workflows (`ARM_SUBSCRIPTION_ID` + `TF_VAR_subscription_id`) | ID da subscription Azure alvo. |
| `EXTERNAL_DATABASE_URL` | infra workflows (`TF_VAR_external_database_url`) | Connection string do PostgreSQL externo (usada quando `enable_managed_db=false`); vai para o Key Vault pelo Terraform. |
| `DB_ADMIN_PASSWORD` | infra workflows (`TF_VAR_db_admin_password`) | Senha do admin do Flexible Server (usada quando `enable_managed_db=true`). |
| `ACR_USERNAME` | `deploy.yml` (login ACR + registro do Web App) | `az acr credential show --name <acr-name> --query username -o tsv` (ACR `admin_enabled=true`, Fase 1). |
| `ACR_PASSWORD` | `deploy.yml` | `az acr credential show --name <acr-name> --query "passwords[0].value" -o tsv`. |

Variables (**não-secretas**, Settings → Secrets and variables → Actions → **Variables**):

| Nome | Usado por | Exemplo |
|---|---|---|
| `TFSTATE_RG` | infra workflows (`-backend-config resource_group_name`) | `rg-tfstate-br` |
| `TFSTATE_STORAGE_ACCOUNT` | infra workflows (`-backend-config storage_account_name`) | `sttfstate...` |
| `TFSTATE_CONTAINER` | infra workflows (`-backend-config container_name`) | `tfstate` |
| `TFSTATE_KEY` | infra workflows (`-backend-config key`) | `azure-enterprise-platform.tfstate` |
| `ACR_LOGIN_SERVER` | `deploy.yml` | `acrazureenterprise.azurecr.io` (default da variável `acr_name`) |
| `AZURE_RESOURCE_GROUP` | `deploy.yml` | `rg-azure-enterprise-platform` |
| `AZURE_WEBAPP_NAME` | `deploy.yml` | `app-servicedesk-backend` |

> Os nomes acima são exatamente os referenciados nos workflows (`secrets.*`/`vars.*`) — nenhum outro secret/variable é necessário.

## Segurança

- Nunca commitar `.env`, `*.tfvars` (nem `terraform.tfvars`) — ambos estão no `.gitignore`; só templates `*.example` com placeholders são versionados.
- Segredos reais vivem em GitHub Secrets e, em runtime Azure, no **Key Vault**, referenciados pelo app via managed identity — nunca em app_settings em texto puro (exceto credenciais do ACR admin, caveat Fase 1 documentado acima).
- Workflows de infra/deploy são **manuais** (e o destroy exige confirmação digitada); CI não tem acesso a nenhuma credencial Azure.

## Autoria e transparência de IA

Desenvolvido com assistência de IA (Claude Code/OmniRoute + orquestração Antigravity) — registro completo de agente/modelo/escopo em [`AUTORIA_IA.md`](AUTORIA_IA.md), conforme a Portaria CNPq nº 3.004/2026.

## Status — Fase 1

Sub-atividades 1–5 concluídas: scaffold/governança → backend .NET 8 + 15 testes → frontend + Dockerfiles + Compose validado localmente → Terraform Azure validado (`fmt`/`validate`, sem apply) → GitHub Actions + este README.

**Próximos passos (Fase 2):** primeiro apply real em Azure (após bootstrap + secrets); migrations EF Core (hoje `EnsureCreated()`); Web App/Static Web App para o frontend; restringir firewall do banco (VNet/private access); ACR via managed identity (`AcrrPull`) desabilitando o admin user.
