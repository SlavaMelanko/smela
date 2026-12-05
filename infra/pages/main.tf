terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.29.0"
    }
  }
}

# Reads CLOUDFLARE_API_TOKEN from the environment
provider "cloudflare" {}

# OpenTofu owns the projects and domains. The deploy step uploads the builds
resource "cloudflare_pages_project" "app" {
  for_each = var.apps

  account_id        = var.account_id
  name              = each.key
  production_branch = "main"
}

resource "cloudflare_pages_domain" "app" {
  for_each = var.apps

  account_id   = var.account_id
  project_name = cloudflare_pages_project.app[each.key].name
  name         = each.value

  # Pages checks the CNAME when the domain is added
  depends_on = [cloudflare_dns_record.app]
}

# Points the hostname at the Pages project. Pages issues the certificate
resource "cloudflare_dns_record" "app" {
  for_each = var.apps

  zone_id = var.zone_id
  name    = each.value
  type    = "CNAME"
  content = cloudflare_pages_project.app[each.key].subdomain # may carry a random suffix if the name is taken
  proxied = true
  ttl     = 1 # automatic
}
