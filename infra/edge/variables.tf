variable "account_id" {
  type = string
}

variable "zone_id" {
  type        = string
  description = "Zone of the domain, e.g. smela.me"
}

variable "hostname" {
  type        = string
  description = "Public API hostname served by the Worker"
}

variable "origin_host" {
  type        = string
  description = "Cloud Run host, without scheme (infra/api output host)"

  validation {
    condition     = !strcontains(var.origin_host, "/")
    error_message = "Use the bare host, e.g. smela-api-xyz.a.run.app, without scheme or path."
  }
}
