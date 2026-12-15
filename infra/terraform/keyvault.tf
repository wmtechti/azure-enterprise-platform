resource "azurerm_key_vault" "kv" {
  name                = var.key_vault_name
  location            = azurerm_resource_group.rg.location
  resource_group_name = azurerm_resource_group.rg.name
  tenant_id           = data.azurerm_client_config.current.tenant_id
  sku_name            = "standard"

  # Fase 1: keep destroy/recreate easy. TODO Fase 2: enable purge protection
  # (and soft-delete recovery controls) once state/lifecycle are remote.
  purge_protection_enabled = false

  tags = local.common_tags
}

# External DB connection string as a Key Vault secret (Fase 1 default path).
# The Web App references it via @Microsoft.KeyVault(SecretUri=...) and reads
# it through its system-assigned managed identity (access policy below).
resource "azurerm_key_vault_secret" "external_database_url" {
  count = local.external_secret_enabled ? 1 : 0

  name         = "external-database-url"
  value        = var.external_database_url
  key_vault_id = azurerm_key_vault.kv.id

  depends_on = [azurerm_key_vault_access_policy.deployer]
}

# Grant the operator (whoever runs terraform) Secret permissions so the
# external_database_url secret can be written during apply.
resource "azurerm_key_vault_access_policy" "deployer" {
  key_vault_id = azurerm_key_vault.kv.id
  tenant_id    = data.azurerm_client_config.current.tenant_id
  object_id    = data.azurerm_client_config.current.object_id

  secret_permissions = ["Get", "List", "Set", "Delete"]
}
