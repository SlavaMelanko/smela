variable "account_id" {
  type = string
}

variable "zone_id" {
  type        = string
  description = "Zone of the domain, e.g. smela.me"
}

variable "apps" {
  type        = map(string)
  description = "Pages project name => public hostname"
}
