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
  description = "Cloud Run host, without scheme (infra/api output url)"
}
