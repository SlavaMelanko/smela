terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.29.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "3.9.1"
    }
  }
}

# Reads CLOUDFLARE_API_TOKEN from the environment
provider "cloudflare" {}

# Shared with the API (EDGE_SECRET), so it trusts the client IP from this Worker
resource "random_password" "edge_secret" {
  length  = 48
  special = false
}

resource "cloudflare_workers_script" "edge" {
  account_id         = var.account_id
  script_name        = "smela-edge"
  content            = file("${path.module}/worker.js")
  main_module        = "worker.js"
  compatibility_date = "2026-12-01"

  bindings = [
    {
      name = "ORIGIN_HOST"
      type = "plain_text"
      text = var.origin_host
    },
    {
      name = "EDGE_SECRET"
      type = "secret_text"
      text = random_password.edge_secret.result
    }
  ]
}

# Creates the DNS record and the certificate for the hostname
resource "cloudflare_workers_custom_domain" "api" {
  account_id = var.account_id
  zone_id    = var.zone_id
  hostname   = var.hostname
  service    = cloudflare_workers_script.edge.script_name
}
