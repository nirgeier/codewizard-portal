# Provider declarations only - `terraform init` downloads the plugins
# into TF_PLUGIN_CACHE_DIR; nothing is planned or applied.
terraform {
  required_providers {
    null = {
      source  = "hashicorp/null"
      version = "~> 3.2"
    }
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.33"
    }
  }
}