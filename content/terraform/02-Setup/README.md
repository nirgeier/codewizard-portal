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

which terraform                    # must resolve - it has to be on your PATH
terraform -help                    # every subcommand
```

Check the rest of the toolchain too:

```sh
docker info >/dev/null && echo "docker ok"
kind version
kubectl version --client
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

## 05. What Terraform actually is

- A single static Go binary - no daemon, no database, no agent running in the
  background.
- It reads your `.tf` files, downloads provider plugins as separate
  executables, and talks to them over gRPC (Lab 04 goes deeper).
- The state is just a file (`terraform.tfstate` locally; remote backends in
  Lab 13).
- The only external dependency is network access to the provider registry
  (or a mirror / plugin cache).

```sh
file "$(which terraform)"   # Mach-O (macOS) or ELF (Linux) executable
```

---

## 06. kind cluster lifecycle

```sh
kind get clusters                   # list existing clusters
kind create cluster --name tf-labs
kind delete cluster --name tf-labs   # start over when the cluster is broken
kubectl config get-contexts         # kind-tf-labs must be the current one
```

A multi-node cluster (some labs schedule pods on workers):

```yaml
# kind-config.yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
  - role: control-plane
  - role: worker
```

```sh
kind create cluster --name tf-labs --config kind-config.yaml
```

All Kubernetes resources in this course live in this cluster. Deleting the
cluster wipes them - the Terraform state then points at resources that no
longer exist (the next `apply` recreates them).

---

## 07. The lab environment at a glance

```mermaid
flowchart LR
    T["terraform CLI"] -->|"gRPC"| P["provider plugins"]
    P -->|"Kubernetes API"| K["kind cluster: tf-labs"]
    K --> D["Docker runtime"]
    U["kubectl"] --> K
```

---

## 08. Shell completion and quality-of-life

- `terraform -install-autocomplete` wires subcommand, resource and argument
  completion into your shell (bash or zsh) - reinstall it after upgrading.
- Useful aliases save keystrokes on every loop:

```sh
alias tf='terraform'
alias tfi='terraform init'
alias tfp='terraform plan'
alias tfa='terraform apply'
alias tfd='terraform destroy'
```

- Completion knows every provider schema once the provider is downloaded,
  so run `terraform init` in a project first for full suggestions.

!!! tip
    Add the aliases to `~/.bashrc` / `~/.zshrc`. The Terraform binary
    supports `terraform console` for expression testing without any project.

---

## Hands-on Tasks

#### 01. Install and verify Terraform

Install Terraform on your machine using whichever method fits your platform,
then prove the installation works.

#### Scenario:
  ◦ You are starting from a machine with no Terraform installed.
  ◦ The verifier is `terraform version` printing a v1.x version string.

!!! tip "Hint"
    `brew install hashicorp/tap/terraform`, or download the binary zip from releases.hashicorp.com and add it to your PATH.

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

!!! tip "Hint"
    `kind create cluster --name tf-labs` then `kubectl get nodes`.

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

!!! tip "Hint"
    `terraform version` prints bundled providers; `terraform providers` outside a configuration directory errors - that is expected.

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

!!! tip "Hint"
    Terraform ships a one-shot installer flag: `terraform -install-autocomplete`.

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

#### 05. Install shell completion and verify it

Install Terraform's shell completion and prove it works by completing a
subcommand.

#### Scenario:
  ◦ `terraform -install-autocomplete` succeeds.
  ◦ In a new shell, `terraform validate<TAB>` offers completions.

!!! tip "Hint"
    restart the shell (or `source ~/.bashrc`) before testing TAB.

<details>
<summary>Solution</summary>

```sh
terraform -install-autocomplete
# follow the printed instructions (usually: restart the shell)
# then:  terraform validate<TAB>   -> completes to "validate"
```

</details>

#### 06. Verify a downloaded binary with its checksum

When installing from the releases zip (not a package manager), verify the
SHA-256 checksum before trusting the binary.

#### Scenario:
  ◦ The official checksums file lists the archive's hash.
  ◦ `sha256sum -c` (or `shasum -a 256` on macOS) confirms the match.

!!! tip "Hint"
    download `terraform_<ver>_SHA256SUMS.txt` from the same release.

<details>
<summary>Solution</summary>

```sh
curl -LO https://releases.hashicorp.com/terraform/1.9.8/terraform_1.9.8_SHA256SUMS.txt
grep "linux_amd64" terraform_1.9.8_SHA256SUMS.txt
sha256sum terraform_1.9.8_linux_amd64.zip   # compare with the line above
# OK or the hash matches -> safe to unzip and install
```

</details>

#### 07. Inspect where Terraform keeps its files

After `init` in a project, identify each artifact Terraform created and
what it is for.

#### Scenario:
  ◦ `.terraform/` holds provider plugins; `.terraform.lock.hcl` pins them.
  ◦ `terraform.tfstate` appears only after an apply.

!!! tip "Hint"
    `ls -la` the project directory after init and after apply.

<details>
<summary>Solution</summary>

```sh
cd ~/tf/01-fmt && terraform init >/dev/null
ls -d .terraform .terraform.lock.hcl     # plugins + lockfile exist now
ls terraform.tfstate 2>/dev/null || echo "no state yet - apply creates it"
terraform apply -auto-approve >/dev/null
ls terraform.tfstate                     # now it exists
```

</details>
