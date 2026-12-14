# Setup

- Install **Terraform**, **Docker**, **kind** and **kubectl** on your machine.
- Verify every tool works before writing any HCL.
- Create a local kind cluster that all the Kubernetes labs will run against.
- Understand how Terraform is wired into your shell (PATH, completions).

---

## What will we learn?

- How to install Terraform on macOS and Linux
- How to verify an installation (`terraform version`, `terraform providers`)
- How to create a local Kubernetes cluster with kind
- How to point kubectl at that cluster

---

## Prerequisites

- macOS or Linux with a package manager (Homebrew / apt), or download binaries manually
- Docker (or any OCI container runtime) installed and running

---

## 01. Install Terraform

=== "macOS (Homebrew)"

    ```sh
    brew tap hashicorp/tap
    brew install hashicorp/tap/terraform
    ```

=== "Linux (apt)"

    ```sh
    wget -O - https://apt.releases.hashicorp.com/gpg | sudo gpg --dearmor -o /usr/share/keyrings/hashicorp-archive-keyring.gpg
    echo "deb [signed-by=/usr/share/keyrings/hashicorp-archive-keyring.gpg] https://apt.releases.hashicorp.com $(lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/hashicorp.list
    sudo apt update && sudo apt install terraform
    ```

=== "Any platform (binary)"

    Download the archive for your platform from
    [releases.hashicorp.com](https://releases.hashicorp.com/terraform/),
    unzip it and put the `terraform` binary on your `PATH`.

---

## 02. Verify the installation

```sh
terraform version
# Terraform v1.9.x
# on linux_amd64

terraform version -json | head -5   # machine-readable output
```

---

## 03. Install a local cluster with kind

- [kind](https://kind.sigs.k8s.io/) runs a Kubernetes cluster inside a Docker
  container - perfect for local hands-on labs.

```sh
brew install kind          # macOS
# or: go install sigs.k8s.io/kind@latest

kind create cluster --name tf-labs
kubectl cluster-info --context kind-tf-labs
kubectl get nodes
```

---

## 04. Point kubectl at the cluster

```sh
# kind writes the kubeconfig automatically; make it the default context:
kubectl config use-context kind-tf-labs
kubectl get namespaces
```

---

## Hands-on Tasks

#### 01. Install and verify Terraform

Install Terraform on your machine using whichever method fits your platform,
then prove the installation works.

#### Scenario:
  ◦ You are starting from a machine with no Terraform installed.
  ◦ The verifier is `terraform version` printing a v1.x version string.

**Hint:** `brew install hashicorp/tap/terraform`, or download the binary zip from releases.hashicorp.com and add it to your PATH.

<details>
<summary>Solution</summary>

```sh
# macOS
brew tap hashicorp/tap && brew install hashicorp/tap/terraform

# verify
terraform version
echo $?   # 0 means success
```

</details>

#### 02. Create the kind cluster

Create a local Kubernetes cluster named `tf-labs` and verify a node is Ready.

#### Scenario:
  ◦ All Kubernetes labs in this course run against this cluster.
  ◦ A node in `Ready` status means the cluster is usable.

**Hint:** `kind create cluster --name tf-labs` then `kubectl get nodes`.

<details>
<summary>Solution</summary>

```sh
kind create cluster --name tf-labs
kubectl cluster-info --context kind-tf-labs
kubectl get nodes
# NAME                 STATUS   ROLES           AGE   VERSION
# tf-labs-control-plane   Ready    control-plane   1m    v1.31.x
```

</details>

#### 03. Inspect the provider plugins Terraform knows about

Terraform downloads provider plugins lazily on `terraform init`. Run the
commands that show what a fresh Terraform installation resolves.

#### Scenario:
  ◦ `terraform version` also lists bundled providers.
  ◦ You want to see which providers exist before writing any configuration.

**Hint:** `terraform version` prints bundled providers; `terraform providers` outside a configuration directory errors - that is expected.

<details>
<summary>Solution</summary>

```sh
terraform version
# Terraform v1.9.x
# on linux_amd64
# ...
# Provider versions bundled with this version of Terraform:
#   ... (null, random, terraform)

cd /tmp && terraform providers
# No resources found - write a configuration first.
# (expected: providers resolve per-configuration after init)
```

</details>

#### 04. Enable shell completions

Autocompletion makes the CLI dramatically faster to work with. Install
completions for your shell.

#### Scenario:
  ◦ You type `terraform <TAB>` and nothing happens yet.
  ◦ Completions cover every subcommand and many resource addresses.

**Hint:** Terraform ships a one-shot installer flag: `terraform -install-autocomplete`.

<details>
<summary>Solution</summary>

```sh
# one-shot installer for bash / zsh / fish / powershell
terraform -install-autocomplete

# reload your shell (or open a new terminal), then:
terraform init <TAB><TAB>
# -> apply, plan, validate, ... complete automatically

# verify the hook was written:
grep -r terraform ~/.bashrc ~/.zshrc 2>/dev/null
```

</details>