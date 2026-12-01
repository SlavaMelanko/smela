variable "project_id" {
  type = string
}

variable "billing_account_id" {
  type = string
}

variable "region" {
  type    = string
  default = "europe-west3" # Frankfurt, next to the Neon database
}

variable "budget_usd" {
  type    = number
  default = 20
}

# Placeholder until CI deploys the first real image. Cloud Run needs
# an image to exist at creation time
variable "image" {
  type    = string
  default = "us-docker.pkg.dev/cloudrun/container/hello"
}

# Non-secret API env vars, see apps/api/src/env
variable "app_env" {
  type    = map(string)
  default = {}
}
