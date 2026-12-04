# Keys match the API's POSTGRES_* env vars, so the provider can change
# without touching consumers

output "connection" {
  sensitive = true
  value = {
    POSTGRES_HOST     = neon_project.main.database_host
    POSTGRES_PORT     = 5432
    POSTGRES_DB       = neon_project.main.database_name
    POSTGRES_USER     = neon_project.main.database_user
    POSTGRES_PASSWORD = neon_project.main.database_password
    POSTGRES_SSLMODE  = "verify-full"
  }
}
