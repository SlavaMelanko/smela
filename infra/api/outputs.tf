output "url" {
  value = google_cloud_run_v2_service.api.uri
}

# The edge Worker needs the bare host to rewrite request URLs
output "host" {
  value = trimprefix(google_cloud_run_v2_service.api.uri, "https://")
}

# Image path CI pushes to: <registry>/api:<tag>
output "registry" {
  value = "${var.region}-docker.pkg.dev/${var.project_id}/${google_artifact_registry_repository.api.repository_id}"
}
