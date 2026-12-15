output "resource_group_name" {
  description = "Resource group created by this module."
  value       = azurerm_resource_group.rg.name
}

output "acr_id" {
  description = "Container Registry resource ID."
  value       = azurerm_container_registry.acr.id
}

output "acr_login_server" {
  description = "ACR login server (e.g. <name>.azurecr.io) used to push/pull images."
  value       = azurerm_container_registry.acr.login_server
}

output "backend_url" {
  description = "Backend Web App HTTPS URL."
  value       = "https://${azurerm_linux_web_app.backend.default_hostname}"
}

output "key_vault_uri" {
  description = "Key Vault URI (vault_uri)."
  value       = azurerm_key_vault.kv.vault_uri
}

output "storage_account_name" {
  description = "Storage Account name used for attachments."
  value       = azurerm_storage_account.storage.name
}

output "app_insights_connection_string" {
  description = "Application Insights connection string."
  value       = azurerm_application_insights.appinsights.connection_string
  sensitive   = true
}

output "postgresql_fqdn" {
  description = "Managed PostgreSQL Flexible Server FQDN (empty when enable_managed_db=false)."
  value       = var.enable_managed_db ? azurerm_postgresql_flexible_server.managed[0].fqdn : ""
}

output "connection_string_source" {
  description = "Where ConnectionStrings__DefaultConnection comes from: managed-flexible-server, external-via-keyvault, or external-direct-or-empty."
  value       = local.connection_string_source
}
