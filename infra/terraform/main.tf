terraform {
  required_version = ">= 1.9"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 4.0"
    }
  }

  # Partial backend configuration (Fase 1).
  # Local validation uses `terraform init -backend=false`.
  # To use remote state, supply the values at init time (Sub-atividade 5 / CI),
  # e.g.:
  #   terraform init \
  #     -backend-config="resource_group_name=rg-tfstate" \
  #     -backend-config="storage_account_name=sttfstate" \
  #     -backend-config="container_name=tfstate" \
  #     -backend-config="key=azure-enterprise-platform.tfstate"
  backend "azurerm" {}
}

provider "azurerm" {
  features {}

  # Optional: leave null to resolve the subscription from the Azure CLI /
  # environment (AZURE_SUBSCRIPTION_ID) used by the operator.
  subscription_id = var.subscription_id
}

data "azurerm_client_config" "current" {}

locals {
  common_tags = merge(
    {
      Project   = "azure-enterprise-platform"
      Phase     = "1"
      ManagedBy = "terraform"
    },
    var.tags,
  )

  # External DB is stored in Key Vault when not using the managed Flexible Server.
  external_secret_enabled = !var.enable_managed_db && var.external_database_url != ""

  backend_image_full = "${azurerm_container_registry.acr.login_server}/${var.backend_image}"

  managed_connection_string = var.enable_managed_db ? "Host=${azurerm_postgresql_flexible_server.managed[0].fqdn};Port=5432;Database=${azurerm_postgresql_flexible_server_database.servicedesk[0].name};Username=${var.db_admin_username};Password=${var.db_admin_password};SSL Mode=Require" : ""

  external_connection_string = local.external_secret_enabled ? "@Microsoft.KeyVault(SecretUri=${azurerm_key_vault_secret.external_database_url[0].id})" : var.external_database_url

  default_connection_string = var.enable_managed_db ? local.managed_connection_string : local.external_connection_string

  connection_string_source = var.enable_managed_db ? "managed-flexible-server" : (local.external_secret_enabled ? "external-via-keyvault" : "external-direct-or-empty")
}

resource "azurerm_resource_group" "rg" {
  name     = var.resource_group_name
  location = var.location

  tags = local.common_tags
}
