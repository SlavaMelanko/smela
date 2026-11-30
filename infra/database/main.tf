terraform {
  required_providers {
    neon = {
      source  = "kislerdm/neon"
      version = "0.18.0"
    }
  }
}

resource "neon_project" "main" {
  name       = "smela"
  org_id     = var.neon_org_id
  region_id  = var.region_id
  pg_version = var.pg_version

  history_retention_seconds = 21600 # free plan maximum (6 hours)
}
