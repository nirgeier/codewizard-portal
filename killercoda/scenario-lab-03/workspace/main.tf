# Lab 03 starter configuration - the smallest working Terraform setup.

terraform {
  required_providers {
    null = {
      source  = "hashicorp/null"
      version = "~> 3.2"
    }
  }
}

resource "null_resource" "hello" {
  triggers = {
    message = "hello terraform"
  }

  provisioner "local-exec" {
    command = "echo '${self.triggers.message}'"
  }
}