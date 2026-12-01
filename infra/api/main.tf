terraform {
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "8.12.0"
    }
  }
}

provider "google" {
  project = var.project_id
  region  = var.region

  # The budgets API needs a quota project when using user credentials
  user_project_override = true
  billing_project       = var.project_id
}

# Reads the local state of the database root. Switch the backend here
# when state moves to a remote bucket
data "terraform_remote_state" "database" {
  backend = "local"
  config = {
    path = "../database/terraform.tfstate"
  }
}

data "google_project" "this" {}

locals {
  database = data.terraform_remote_state.database.outputs.connection

  # Values are added by hand, so they never enter the state:
  #   printf '%s' "$VALUE" | gcloud secrets versions add NAME --data-file=-
  manual_secrets = toset([
    "JWT_SECRET",
    "CAPTCHA_SECRET_KEY",
    "EMAIL_RESEND_API_KEY",
    "GOOGLE_CLIENT_SECRET",
  ])

  plain_env = merge(
    nonsensitive({ for key, value in local.database : key => tostring(value) if key != "POSTGRES_PASSWORD" }),
    var.app_env,
  )

  secret_names = setunion(local.manual_secrets, ["POSTGRES_PASSWORD"])
}

resource "google_project_service" "apis" {
  for_each = toset([
    "run.googleapis.com",
    "artifactregistry.googleapis.com",
    "secretmanager.googleapis.com",
    "billingbudgets.googleapis.com",
  ])

  service            = each.key
  disable_on_destroy = false
}

resource "google_artifact_registry_repository" "api" {
  repository_id = "smela"
  location      = var.region
  format        = "DOCKER"

  # Stay inside the 0.5 GB free storage
  cleanup_policies {
    id     = "delete-old"
    action = "DELETE"
    condition {
      older_than = "604800s" # 7 days
    }
  }
  cleanup_policies {
    id     = "keep-recent"
    action = "KEEP"
    most_recent_versions {
      keep_count = 3
    }
  }

  depends_on = [google_project_service.apis]
}

resource "google_service_account" "api" {
  account_id   = "smela-api"
  display_name = "smela api (Cloud Run runtime)"

  depends_on = [google_project_service.apis]
}

resource "google_secret_manager_secret" "app" {
  for_each = local.secret_names

  secret_id = each.key
  replication {
    auto {}
  }

  depends_on = [google_project_service.apis]
}

# The database password comes from the database root, the rest is manual
resource "google_secret_manager_secret_version" "postgres_password" {
  secret      = google_secret_manager_secret.app["POSTGRES_PASSWORD"].id
  secret_data = local.database["POSTGRES_PASSWORD"]
}

resource "google_secret_manager_secret_iam_member" "api_reads" {
  for_each = local.secret_names

  secret_id = google_secret_manager_secret.app[each.key].id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.api.email}"
}

resource "google_cloud_run_v2_service" "api" {
  name                = "smela-api"
  location            = var.region
  deletion_protection = false

  template {
    service_account = google_service_account.api.email

    scaling {
      min_instance_count = 0 # scale to zero to stay in the free tier
      max_instance_count = 2
    }

    containers {
      image = var.image

      resources {
        limits = {
          cpu    = "1"
          memory = "512Mi"
        }
        cpu_idle = true # bill CPU only while handling requests
      }

      dynamic "env" {
        for_each = local.plain_env
        content {
          name  = env.key
          value = env.value
        }
      }

      dynamic "env" {
        for_each = local.secret_names
        content {
          name = env.key
          value_source {
            secret_key_ref {
              secret  = google_secret_manager_secret.app[env.key].secret_id
              version = "latest"
            }
          }
        }
      }
    }
  }

  # CI owns deploys, so it changes the image and its own metadata
  lifecycle {
    ignore_changes = [
      template[0].containers[0].image,
      client,
      client_version,
    ]
  }

  depends_on = [
    google_secret_manager_secret_version.postgres_password,
    google_secret_manager_secret_iam_member.api_reads,
  ]
}

resource "google_cloud_run_v2_service_iam_member" "public" {
  name     = google_cloud_run_v2_service.api.name
  location = google_cloud_run_v2_service.api.location
  role     = "roles/run.invoker"
  member   = "allUsers"
}

# Emails billing admins at each threshold, no notification channel needed
resource "google_billing_budget" "api" {
  billing_account = var.billing_account_id
  display_name    = "smela"

  budget_filter {
    projects = ["projects/${data.google_project.this.number}"]
  }

  amount {
    specified_amount {
      currency_code = "USD"
      units         = tostring(var.budget_usd)
    }
  }

  threshold_rules {
    threshold_percent = 0.5
  }
  threshold_rules {
    threshold_percent = 0.9
  }
  threshold_rules {
    threshold_percent = 1.0
  }

  depends_on = [google_project_service.apis]
}
