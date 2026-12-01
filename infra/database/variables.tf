variable "neon_org_id" {
  type = string
}

variable "region_id" {
  type    = string
  default = "aws-eu-central-1"
}

variable "pg_version" {
  type    = number
  default = 18 # keep in sync with apps/api/docker-compose-dev.yml
}
