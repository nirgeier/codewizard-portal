variable "environment" {
  description = "Name of the environment this configuration deploys to"
  type        = string
  default     = "dev"
}

variable "instance_count" {
  description = "How many instances to create"
  type        = number
  default     = 2
}