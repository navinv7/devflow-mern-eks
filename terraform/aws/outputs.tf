output "aws_region" {
  value = var.aws_region
}

output "cluster_name" {
  value = aws_eks_cluster.devflow.name
}

output "cluster_endpoint" {
  value = aws_eks_cluster.devflow.endpoint
}

output "worker_nodegroup_name" {
  value = aws_eks_node_group.workers.node_group_name
}

output "worker_iam_role_arn" {
  value = aws_iam_role.eks_worker.arn
}

output "github_actions_role_arn" {
  value = aws_iam_role.github_actions.arn
}

output "backend_ecr_url" {
  value = aws_ecr_repository.backend.repository_url
}

output "frontend_ecr_url" {
  value = aws_ecr_repository.frontend.repository_url
}

output "vpc_id" {
  value = aws_vpc.devflow.id
}

output "public_subnet_ids" {
  value = [for subnet in aws_subnet.public : subnet.id]
}
