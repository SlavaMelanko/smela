# Set as EDGE_SECRET in the API env
output "edge_secret" {
  sensitive = true
  value     = random_password.edge_secret.result
}
