output "project_details" {
  description = "DevFlow project configuration"
  value       = terraform_data.devflow.output
}

output "project_id" {
  description = "Generated project identifier"
  value       = local.project_id
}
