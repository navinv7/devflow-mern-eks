variable "project_name" {
  description = "Name of the project"
  type        = string
  default     = "DevFlow"
}

variable "environment" {
  description = "Deployment environment"
  type        = string
  default     = "development"
}

variable "region" {
  description = "AWS deployment region"
  type        = string
  default     = "ap-south-1"
}
