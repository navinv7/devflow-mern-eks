variable "aws_region" {
  description = "AWS deployment region"
  type        = string
  default     = "ap-south-1"
}

variable "cluster_name" {
  description = "EKS cluster name"
  type        = string
  default     = "devflow-eks"
}

variable "kubernetes_version" {
  description = "EKS Kubernetes version"
  type        = string
  default     = "1.37"
}

variable "vpc_cidr" {
  description = "VPC IPv4 CIDR"
  type        = string
  default     = "10.20.0.0/16"
}

variable "node_instance_type" {
  description = "EC2 worker instance type"
  type        = string
  default     = "t3.large"
}

variable "node_disk_size" {
  description = "Worker node root disk size"
  type        = number
  default     = 30
}

variable "github_owner" {
  description = "GitHub username or organization"
  type        = string
  default     = "navinv7"
}

variable "github_repo" {
  description = "devflow-mern-eks GitHub repository"
  type        = string
}

variable "github_branch" {
  description = "GitHub deployment branch"
  type        = string
  default     = "main"
}
