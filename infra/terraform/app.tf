# Container Registry (ACR).
#
# NOTE (Fase 1 caveat): `admin_enabled = true` because azurerm_linux_web_app
# with a custom Docker image needs registry credentials
# (docker_registry_username/password in site_config). The ACR admin user is a
# shared credential; TODO Fase 2: disable the admin user and pull via managed
# identity (AcrrPull role assignment) instead, then rotate the admin password.
resource "azurerm_container_registry" "acr" {
  name                = var.acr_name
  resource_group_name = azurerm_resource_group.rg.name
  location            = azurerm_resource_group.rg.location
  sku                 = "Basic"
  admin_enabled       = true

  tags = local.common_tags
}

resource "azurerm_service_plan" "plan" {
  name                = "plan-azenterpriseplat"
  resource_group_name = azurerm_resource_group.rg.name
  location            = azurerm_resource_group.rg.location
  os_type             = "Linux"
  sku_name            = var.service_plan_sku

  tags = local.common_tags
}

# Backend Web App (custom Docker image from ACR).
# The backend container listens on 8080 (backend/Dockerfile EXPOSE 8080,
# ASPNETCORE_URLS=http://+:8080); WEBSITES_PORT mirrors that so the Azure
# router forwards to the right port.
resource "azurerm_linux_web_app" "backend" {
  name                = var.backend_app_name
  resource_group_name = azurerm_resource_group.rg.name
  location            = azurerm_resource_group.rg.location
  service_plan_id     = azurerm_service_plan.plan.id

  https_only = true

  identity {
    type = "SystemAssigned"
  }

  site_config {
    application_stack {
      docker_image_name        = local.backend_image_full
      docker_registry_url      = "https://${azurerm_container_registry.acr.login_server}"
      docker_registry_username = azurerm_container_registry.acr.admin_username
      docker_registry_password = azurerm_container_registry.acr.admin_password
    }
  }

  app_settings = {
    # Container listens on 8080 (see backend/Dockerfile).
    ASPNETCORE_URLS = "http://+:8080"
    WEBSITES_PORT   = "8080"

    # Matches docker-compose.yml / GetConnectionString("DefaultConnection").
    # Managed path: plain string built from the Flexible Server.
    # External path: Key Vault reference (resolved via managed identity).
    ConnectionStrings__DefaultConnection = local.default_connection_string

    APPLICATIONINSIGHTS_CONNECTION_STRING = azurerm_application_insights.appinsights.connection_string

    # Attachments storage (container name fixed to 'attachments').
    STORAGE_ACCOUNT_NAME   = azurerm_storage_account.storage.name
    STORAGE_CONTAINER_NAME = azurerm_storage_container.attachments.name
  }

  tags = local.common_tags

  # NOTE: intentionally NO depends_on azurerm_key_vault_access_policy.backend
  # here — that policy reads this app's managed-identity principal_id, so a
  # depends_on would be a dependency cycle. The @Microsoft.KeyVault(...)
  # app_setting is resolved at runtime via the managed identity; the policy
  # below is created right after the app. TODO Fase 2: if the reference shows
  # unresolved on first boot, restart the Web App after apply (or split into
  # two apply stages / move to RBAC role assignments).
}

# Grant the backend's managed identity read access to Key Vault secrets so the
# @Microsoft.KeyVault(...) reference in app_settings resolves at runtime.
# Uses the access-policy model for consistency with keyvault.tf (Fase 1).
resource "azurerm_key_vault_access_policy" "backend" {
  key_vault_id = azurerm_key_vault.kv.id
  tenant_id    = data.azurerm_client_config.current.tenant_id
  object_id    = azurerm_linux_web_app.backend.identity[0].principal_id

  secret_permissions = ["Get", "List"]
}
