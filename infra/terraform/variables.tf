variable "subscription_id" {
  description = "Azure subscription ID. Null = resolve from CLI/env (AZURE_SUBSCRIPTION_ID)."
  type        = string
  default     = null
}

variable "location" {
  description = "Azure region for all resources."
  type        = string
  default     = "eastus"
}

variable "resource_group_name" {
  description = "Name of the resource group (created by this module)."
  type        = string
  default     = "rg-azure-enterprise-platform"
}

variable "acr_name" {
  description = "Container Registry name. Must be globally unique, alphanumeric only, 5-50 chars."
  type        = string
  default     = "acrazureenterprise"

  validation {
    condition     = can(regex("^[a-z0-9]{5,50}$", var.acr_name))
    error_message = "acr_name must be 5-50 lowercase alphanumeric characters and globally unique."
  }
}

variable "service_plan_sku" {
  description = "SKU name for the Linux App Service Plan (e.g. B1, B2, P0v3)."
  type        = string
  default     = "B1"
}

variable "backend_app_name" {
  description = "Name of the backend Linux Web App (App Service default hostname is derived from it)."
  type        = string
  default     = "app-servicedesk-backend"
}

variable "backend_image" {
  description = "Container image passed to the Web App, relative to the ACR login server (e.g. servicedesk-backend:latest)."
  type        = string
  default     = "servicedesk-backend:latest"
}

variable "frontend_image" {
  description = "Frontend image name (reserved for a future frontend Web App / Static Web App; not deployed in Fase 1)."
  type        = string
  default     = "servicedesk-frontend:latest"
}

variable "key_vault_name" {
  description = "Key Vault name. Must be globally unique, 3-24 chars, letters/numbers/hyphens, starts with a letter."
  type        = string
  default     = "kv-azenterpriseplat"

  validation {
    condition     = can(regex("^[a-zA-Z][a-zA-Z0-9-]{2,23}$", var.key_vault_name))
    error_message = "key_vault_name must be 3-24 chars, start with a letter, and contain only letters, numbers and hyphens."
  }
}

variable "storage_account_name" {
  description = "Storage Account name. Must be globally unique, lowercase alphanumeric, 3-24 chars."
  type        = string
  default     = "stazenterpriseplat"

  validation {
    condition     = can(regex("^[a-z0-9]{3,24}$", var.storage_account_name))
    error_message = "storage_account_name must be 3-24 lowercase alphanumeric characters and globally unique."
  }
}

variable "tags" {
  description = "Additional tags merged over the common tags (Project/Phase/ManagedBy)."
  type        = map(string)
  default     = {}
}

variable "enable_managed_db" {
  description = "When true, create azurerm_postgresql_flexible_server and build the connection string from it. When false (default/Fase 1), use external_database_url (via Key Vault when set)."
  type        = bool
  default     = false
}

variable "external_database_url" {
  description = "External PostgreSQL connection string used when enable_managed_db=false. Stored in Key Vault (secret 'external-database-url') and referenced from the Web App via a Key Vault reference. Never commit a real value; supply via terraform.tfvars (gitignored) or TF_VAR_external_database_url."
  type        = string
  default     = ""
  sensitive   = true
}

variable "db_admin_username" {
  description = "Administrator login for the managed PostgreSQL Flexible Server."
  type        = string
  default     = "servicedeskadmin"
}

variable "db_name" {
  description = "Database name created on the managed Flexible Server."
  type        = string
  default     = "servicedesk"
}

variable "db_admin_password" {
  description = "Administrator password for the managed PostgreSQL Flexible Server (required when enable_managed_db=true). Supply via TF_VAR_db_admin_password or a gitignored tfvars; never commit."
  type        = string
  default     = null
  sensitive   = true
}
