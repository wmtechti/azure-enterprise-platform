# infra/terraform — Azure Enterprise Platform (Fase 1)

Terraform (azurerm `~> 4.0`, Terraform `>= 1.9`) para a Fase 1: Resource Group,
ACR, App Service Plan + Linux Web App (backend, imagem Docker do ACR), Key Vault,
Storage Account (container `attachments`), Log Analytics + Application Insights,
e PostgreSQL Flexible Server opcional (toggle `enable_managed_db`).

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `main.tf` | `terraform`/`provider "azurerm"`, backend parcial `azurerm`, locals (tags, connection string) e Resource Group |
| `variables.tf` | Variáveis (região, nomes globais, SKU, imagens, toggle de DB, senhas sensíveis) |
| `keyvault.tf` | Key Vault, secret `external-database-url` (quando aplicável) e access policy do operador |
| `storage.tf` | Storage Account + container privado `attachments` |
| `monitoring.tf` | Log Analytics Workspace (30d) + Application Insights |
| `app.tf` | ACR, Service Plan, Linux Web App (backend) e access policy da managed identity |
| `database.tf` | PostgreSQL Flexible Server (somente `enable_managed_db=true`) |
| `outputs.tf` | URLs/IDs/nomes relevantes (`backend_url`, `acr_login_server`, `key_vault_uri`, `postgresql_fqdn`, `connection_string_source`, ...) |
| `terraform.tfvars.example` | Modelo de variáveis — copiar para `terraform.tfvars` (gitignored) |

## Toggle de banco (`enable_managed_db`)

- **`false` (padrão Fase 1):** banco externo. Se `external_database_url != ""`, o
  valor é gravado no Key Vault (secret `external-database-url`) e o Web App o lê
  via referência `@Microsoft.KeyVault(SecretUri=...)` com sua managed identity
  system-assigned. Se vazio, o app_setting recebe `""` (app sobe sem DB até a URL
  ser definida).
- **`true`:** cria `azurerm_postgresql_flexible_server` + database `servicedesk`
  e monta `ConnectionStrings__DefaultConnection` a partir do FQDN/senha.

## Validação local (sem credenciais Azure)

```sh
docker run --rm -v "$PWD/infra/terraform:/tf" -w /tf hashicorp/terraform:1.9 init -backend=false
docker run --rm -v "$PWD/infra/terraform:/tf" -w /tf hashicorp/terraform:1.9 fmt -check
docker run --rm -v "$PWD/infra/terraform:/tf" -w /tf hashicorp/terraform:1.9 validate
```

O bloco `backend "azurerm" {}` é parcial: o `init -backend=false` ignora o
remote state para validar. Para aplicar de verdade, inicialize com
`-backend-config` (ver comentário em `main.tf`) — provisionar o storage de
state é responsabilidade do CI/CD (Sub-atividade 5).

## Caveats Fase 1 (TODOs documentados no código)

- **ACR `admin_enabled = true`:** necessário para `azurerm_linux_web_app` com
  imagem Docker customizada receber credenciais do registry. Fase 2: desabilitar
  o admin user, puxar via managed identity (`AcrrPull`) e rotacionar a senha.
- **Firewall do Flexible Server:** `public_network_access_enabled = true` +
  regra `0.0.0.0-0.0.0.0` ("AllowAll-Fase1-dev-only") porque o App Service sem
  VNet integration tem IPs de saída variáveis. **Não reutilizar fora de dev
  descartável** — Fase 2: restringir (VNet/private access).
- **Purge protection do Key Vault desabilitada** para facilitar destroy/recreate
  na Fase 1.
- **Apenas o backend** é um Web App nesta fase; o frontend (`frontend_image`)
  é reservado para fase posterior.
- **Access policy da managed identity após o Web App:** o `azurerm_key_vault_access_policy.backend`
  lê o `principal_id` do Web App, então não há `depends_on` inverso (seria ciclo —
  o `validate` acusa). A referência Key Vault resolve em runtime; se na primeira
  subida ela aparecer não resolvida, reiniciar o Web App após o apply (TODO Fase 2:
  estágios separados ou RBAC).

## Variáveis sensíveis

Nunca commitar valores reais. Use `terraform.tfvars` (gitignored — cópia do
`.example` com placeholders) ou variáveis de ambiente `TF_VAR_<nome>`
(ex.: `TF_VAR_db_admin_password`, `TF_VAR_external_database_url`).

O arquivo `.terraform.lock.hcl` **é commitado** (reprodutibilidade do provider —
recomendação HashiCorp); state, diretório `.terraform/` e `*.tfvars` continuam
ignorados.
