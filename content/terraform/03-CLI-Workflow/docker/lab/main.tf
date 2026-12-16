# Lab 03 configuration: the smallest working Terraform setup.
# Used by the lab walkthrough and by verify-install.sh.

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