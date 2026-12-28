terraform {
  required_version = ">= 1.4.0"
}

locals {
  project_id = "${var.project_name}-${var.environment}"
}

resource "terraform_data" "devflow" {
  input = {
    project     = var.project_name
    environment = var.environment
    region      = var.region
    project_id  = local.project_id
    frontend    = "React"
    backend     = "Node.js"
    database    = "MongoDB"
    platform    = "Kubernetes"
  }
}
