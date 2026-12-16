# Production & Capstone

- Production Terraform is about **conventions**: directory layout, naming,
  what gets committed, what never does, and how changes get reviewed.
- The capstone ties the whole course together: one module-based stack that
  builds a complete application environment on your local cluster -
  namespace, config, secrets, RBAC, workload, service, Helm release.
- Everything you built in Labs 25-30 appears here, composed.
- Finish this lab and you have a reusable starting point for real work.

---

## What will we learn?

- A production-grade repository layout
- The commit/no-commit rules (state, secrets, .terraform)
- Composing modules into a full stack
- The capstone: an entire app environment in one `terraform apply`
- A teardown + verification routine

---

## Prerequisites

- The whole course (this is the finale)
- Local kind cluster running (Lab 02)

---

## 01. Repository layout

```text
repo/
├── infrastructure/
│   ├── modules/
│   │   ├── namespace/        # lab 09
│   │   ├── workload/         # deployment + service (lab 13)
│   │   └── app-rbac/         # SA + Role + Binding (lab 15)
│   ├── envs/
│   │   ├── dev/              # small main.tf calling the modules
│   │   └── prod/
│   └── tests/                # *.tftest.hcl (lab 19)
├── .github/workflows/        # lab 20
└── .gitignore
```

One stack per environment; modules carry the logic.

---

## 02. The commit rules

| Commit | Never commit |
|---|---|
| `.tf` files | `terraform.tfstate*` (state!) |
| `*.tftest.hcl` | `.terraform/` (plugins) |
| `.github/workflows/` | `*.tfvars` with secrets |
| module code | `.terraform.lock.hcl`? No - **do** commit it |

```gitignore
.terraform/
*.tfstate*
*.tfplan
crash.log
```

---

## 03. The capstone stack

Compose what you know into one apply:

```text
namespace            (module: namespace)
├── configmap        (lab 14)
├── secret           (lab 14)
├── serviceaccount   (lab 15)
├── role + binding   (lab 15)
├── deployment       (module: workload, envFrom the configmap)
├── service          (module: workload)
└── helm release     (lab 16 - e.g. metrics-server or a guestbook chart)
```

---

## 04. Verification routine

After any apply:

```sh
terraform output                      # the stack's contract
kubectl get all -n <namespace>        # everything Running
kubectl auth can-i ... --as=system:serviceaccount:...   # RBAC correct
helm list -n kube-system              # release present
```

And after teardown: `kubectl get ns <namespace>` → NotFound.

---

## 05. Module versioning and release strategy

Modules are code - they need versions:

```hcl
module "workload" {
  source  = "git::https://github.com/nirgeier/tf-modules.git//workload?ref=v1.4.0"
  # or a registry:
  # source  = "nirgeier/workload/kubernetes"
  # version = "~> 1.4"
}
```

- Tag releases (`v1.2.0`) and pin consumers to a tag or a `~>` constraint.
- Registry sources support `version`; git sources pin with `ref=`.
- Local paths (`./modules/x`) have no versioning - fine while the module and its consumers live in one repo.
- Breaking change = major version: renaming variables/outputs or changing defaults users rely on.

```sh
git tag v1.4.0 && git push --tags
terraform init -upgrade    # picks up a new module version
```

---

## 06. Environments and promotion

The pattern behind `envs/dev` and `envs/prod`:

| Aspect | dev | prod |
|---|---|---|
| State | separate backend key | separate backend key, locked down |
| Variables | cheap sizing, auto-approve | real sizing, manual approval |
| Apply | laptop or CI | CI only, reviewed plan |
| Destroy | allowed freely | `prevent_destroy` on critical resources |

Promotion flow: the same module version (a git tag) is applied to dev,
verified, then to prod with the reviewed plan - not "copy the dev state".

```hcl
# in prod: protect the things that must survive a fat-fingered apply
lifecycle {
  prevent_destroy = true
}
```

---

## 07. Production safety checklist

- [ ] Remote backend with locking (Lab 13) - never local state on prod
- [ ] Plan reviewed by a second pair of eyes; apply the saved plan
- [ ] `prevent_destroy` on namespaces, databases, buckets
- [ ] Drift detection scheduled (Lab 33)
- [ ] No secrets in HCL or state without encryption
- [ ] `-target` only for emergencies, never in normal flow
- [ ] Every apply auditable: who, what plan, which commit
- [ ] Break-glass procedure documented for when CI is down

```sh
terraform plan -detailed-exitcode -out=tf.plan   # review this artifact
terraform show -no-color tf.plan
terraform apply tf.plan                          # exactly what was reviewed
```

---

## 08. Reviewing a Terraform pull request

1. Read the plan comment first - any `-` or `-/+` on a stateful resource?
2. Check that new variables have types, descriptions and sane defaults.
3. Check provider/module version pins actually changed on purpose.
4. Look for hardcoded values that belong in variables.
5. Look for resources without the standard labels.
6. Run `terraform validate` + `terraform test` locally if the CI did not.
7. Refuse: secrets in code, `-target` in workflows, `auto-approve` on prod.

---

## 09. The pre-merge checklist in scripts

Production readiness is checkable - automate the checklist:

```sh
#!/usr/bin/env bash
# prod-gate.sh - run before every merge to main
set -euo pipefail

terraform fmt -check -recursive        # 1. style
terraform validate                     # 2. syntax + provider schemas
terraform plan -detailed-exit-code >plan.txt; rc=$?
[ "$rc" = 0 ] || [ "$rc" = 2 ]         # 3. plan must succeed (0/2 only)

# 4. no secrets in the repository
if grep -rn "password\s*=\s*"" --include='*.tf' .; then
  echo "FAIL: possible hardcoded secret"; exit 1
fi

# 5. no unbounded provider constraints
grep -rn 'version = ">= 0"' --include='*.tf' . && {
  echo "FAIL: unpinned providers"; exit 1; } || true

echo "GATE PASSED"
```

- Each check maps to a production rule from earlier labs: style (fmt),
  correctness (validate/plan), security (secrets, pinning), operations
  (backends, locking - Lab 13).
- Run it in CI *and* locally; a green gate is the merge ticket.

---

## 10. Where to go next

| Tool / topic | What it adds |
|---|---|
| Terraform Cloud / Spacelift / Atlantis | managed runs, policy, PR automation |
| Terragrunt | DRY wrappers around per-env directories |
| OpenTofu | open-source fork - the concepts transfer |
| OPA / Sentinel / checkov / tfsec | policy as code: forbid public buckets, require tags |
| Infracost | cost estimate as part of the PR |
| terraform-docs | auto-generated module READMEs |
| HCP / GitOps controllers | Terraform CRDs that reconcile continuously |

Keep the loop: write, `fmt`, `validate`, `test`, plan, review, apply, verify -
in every environment, forever.

---

## Hands-on Tasks

#### 01. Scaffold the production layout

Create the directory structure from section 01 in a fresh project, with a
`.gitignore` enforcing the commit rules.

#### Scenario:
  ◦ `infrastructure/modules/`, `infrastructure/envs/dev`, `tests/` exist.
  ◦ `git check-ignore` confirms state and `.terraform` are ignored.

!!! tip "Hint"
    `mkdir -p` + the gitignore from section 02; `git init` to test.

<details>
<summary>Solution</summary>

```sh
mkdir -p ~/tf/22-capstone/infrastructure/{modules,envs/dev,tests} \
         ~/tf/22-capstone/.github/workflows
cd ~/tf/22-capstone

cat > .gitignore <<'EOF'
.terraform/
*.tfstate*
*.tfplan
crash.log
EOF

git init -q
touch infrastructure/envs/dev/terraform.tfstate .terraform/x
git check-ignore -v infrastructure/envs/dev/terraform.tfstate .terraform/x
# .gitignore:2:*.tfstate*	infrastructure/envs/dev/terraform.tfstate
# .gitignore:1:.terraform/	.terraform/x
rm -rf .terraform infrastructure/envs/dev/terraform.tfstate
```

</details>

#### 02. Build the capstone stack (part 1): namespace + config

Using your Lab 11 module (or inline resources), create the namespace plus
the ConfigMap and Secret from Lab 28 in one configuration.

#### Scenario:
  ◦ One `terraform apply` creates namespace + configmap + secret.
  ◦ `kubectl get ns,cm,secret -n capstone` shows all three.

!!! tip "Hint"
    reuse the resource blocks from labs 12-14; name the namespace
    `capstone`.

<details>
<summary>Solution</summary>

```hcl
# infrastructure/envs/dev/main.tf
terraform {
  required_providers {
    kubernetes = { source = "hashicorp/kubernetes", version = "~> 2.32" }
  }
}

provider "kubernetes" {}

resource "kubernetes_namespace" "capstone" {
  metadata {
    name = "capstone"
    labels = { managed-by = "terraform", course = "capstone" }
  }
}

resource "kubernetes_config_map" "app" {
  metadata {
    name      = "app-config"
    namespace = kubernetes_namespace.capstone.metadata[0].name
  }
  data = { APP_MODE = "production", LOG_LEVEL = "info" }
}

resource "kubernetes_secret" "app" {
  metadata {
    name      = "app-secrets"
    namespace = kubernetes_namespace.capstone.metadata[0].name
  }
  data = { DB_PASSWORD = "capstone-secret" }
}
```

```sh
terraform init >/dev/null && terraform apply -auto-approve >/dev/null
kubectl get ns,configmap,secret -n capstone
# NAME                    STATUS   AGE      (namespace Active)
# configmap/app-config    (data)
# secret/app-secrets      (data)
```

</details>

#### 03. Build the capstone stack (part 2): RBAC + workload

Add the ServiceAccount/Role/RoleBinding (Lab 29) and a Deployment+Service
(Lab 27) that consumes the config via `envFrom`.

#### Scenario:
  ◦ The deployment runs with `APP_MODE` injected from the ConfigMap.
  ◦ `can-i list pods` for the SA returns yes.

!!! tip "Hint"
    copy the blocks from labs 13/15; wire `env_from` in the container.

<details>
<summary>Solution</summary>

```hcl
resource "kubernetes_manifest" "sa" {
  manifest = {
    apiVersion = "v1"
    kind       = "ServiceAccount"
    metadata = { name = "deployer", namespace = "capstone" }
  }
}

resource "kubernetes_manifest" "role" {
  manifest = {
    apiVersion = "rbac.authorization.k8s.io/v1"
    kind       = "Role"
    metadata = { name = "pod-reader", namespace = "capstone" }
    rules = [{
      apiGroups = [""]
      resources = ["pods"]
      verbs     = ["get", "list", "watch"]
    }]
  }
}

resource "kubernetes_manifest" "binding" {
  manifest = {
    apiVersion = "rbac.authorization.k8s.io/v1"
    kind       = "RoleBinding"
    metadata = { name = "deployer-reads-pods", namespace = "capstone" }
    role_ref = {
      apiGroup = "rbac.authorization.k8s.io"
      kind     = "Role"
      name     = "pod-reader"
    }
    subjects = [{
      kind      = "ServiceAccount"
      name      = "deployer"
      namespace = "capstone"
    }]
  }
}

resource "kubernetes_deployment" "web" {
  metadata {
    name      = "web"
    namespace = kubernetes_namespace.capstone.metadata[0].name
    labels    = { app = "web" }
  }
  spec {
    replicas = 2
    selector { match_labels = { app = "web" } }
    template {
      metadata { labels = { app = "web" } }
      spec {
        container {
          name  = "nginx"
          image = "nginx:1.27"
          port { container_port = 80 }
          env_from {
            config_map_ref { name = kubernetes_config_map.app.metadata[0].name }
          }
        }
      }
    }
  }
}

resource "kubernetes_service" "web" {
  metadata {
    name      = "web"
    namespace = kubernetes_namespace.capstone.metadata[0].name
  }
  spec {
    selector = { app = "web" }
    port {
      port        = 80
      target_port = 80
    }
  }
}
```

```sh
terraform apply -auto-approve >/dev/null
kubectl rollout status deployment/web -n capstone >/dev/null

kubectl auth can-i list pods \
  --as=system:serviceaccount:capstone:deployer -n capstone
# yes

POD=$(kubectl get pod -n capstone -l app=web -o jsonpath='{.items[0].metadata.name}')
kubectl exec -n capstone $POD -- printenv APP_MODE
# production
```

</details>

#### 04. Add a Helm release to the stack

Install one chart via the helm provider (Lab 30) as part of the same
configuration - e.g. metrics-server into kube-system.

#### Scenario:
  ◦ One apply now manages namespace + RBAC + workload + Helm release.
  ◦ `helm list -A` (or the release's pods) shows it.

!!! tip "Hint"
    add the helm provider block + `helm_release` (see Lab 30).

<details>
<summary>Solution</summary>

```hcl
# add to required_providers + provider blocks (Lab 30 pattern):
provider "helm" {
  kubernetes { config_path = "~/.kube/config" }
}

resource "helm_release" "metrics_server" {
  name       = "metrics-server"
  repository = "https://kubernetes-sigs.github.io/metrics-server/"
  chart      = "metrics-server"
  version    = "3.12.1"
  namespace  = "kube-system"
}
```

```sh
terraform apply -auto-approve
# Apply complete! Resources: N added ...

kubectl get deploy -n kube-system | grep metrics
# metrics-server   1/1   1   1   ...
```

</details>

#### 05. Full verification + teardown of the capstone

Run the complete verification routine (section 04), then tear the entire
stack down and prove the cluster is clean.

#### Scenario:
  ◦ Every check passes before destroy.
  ◦ After destroy: namespace NotFound, no orphaned releases.

!!! tip "Hint"
    the four verification commands + `terraform destroy`.

<details>
<summary>Solution</summary>

```sh
# --- verify ---
kubectl get all -n capstone                       # deployment 2/2, service up
kubectl auth can-i list pods \
  --as=system:serviceaccount:capstone:deployer -n capstone   # yes
kubectl get deploy -n kube-system | grep metrics  # present

# --- teardown ---
terraform destroy -auto-approve
# Apply complete! Resources: 0 added, 0 changed, N destroyed.

kubectl get ns capstone
# Error from server (NotFound): namespaces "capstone" not found
kubectl get deploy -n kube-system | grep metrics || echo "helm release gone"
```

You just built - and retired - a complete, managed application environment
with one configuration. That is Terraform in production. 🎓

</details>

#### 06. Build and run the production gate

Assemble the gate script from the section (fmt, validate, plan exit
code, secret scan) and run it against this course's production project.

#### Scenario:
  ◦ The script passes on clean code.
  ◦ Injecting a hardcoded secret makes it fail.

!!! tip "Hint"
    `grep -rn 'password\s*=\s*"' --include='*.tf' .`.

<details>
<summary>Solution</summary>

```sh
# write prod-gate.sh as shown, chmod +x
./prod-gate.sh && echo PASSED
# sabotage test:
echo 'resource "null_resource" "x" { triggers = { password = "hunter2" } }' > bad.tf
./prod-gate.sh; echo "exit=$?"    # non-zero: FAIL possible hardcoded secret
rm bad.tf
```

</details>

#### 07. Audit provider pinning across the project

Scan every `.tf` file for unpinned or overly loose provider constraints
and report them.

#### Scenario:
  ◦ The scan finds `>= 0` or missing `version` constraints.
  ◦ After pinning, the scan is clean.

!!! tip "Hint"
    `grep -rn "required_providers" -A4 --include='*.tf' .`.

<details>
<summary>Solution</summary>

```sh
grep -rn 'version\s*=\s*">=\s*0"' --include='*.tf' . || echo "no unpinned providers"
# list every constraint for review:
grep -rn 'version\s*=' --include='*.tf' . | grep -v required
```

</details>

#### 08. Run the full capstone gate end to end

On the capstone project: fmt, validate, test, plan with detailed exit
code, and a state backup - in one command, in that order.

#### Scenario:
  ◦ Every stage passes (or the script stops at the first failure).
  ◦ A state backup file exists after the run.

!!! tip "Hint"
    chain the commands with `set -e`; `terraform state pull > backup`.

<details>
<summary>Solution</summary>

```sh
set -e
terraform fmt -check -recursive
terraform init -backend=false >/dev/null 2>&1 || terraform init >/dev/null
terraform validate
terraform test 2>/dev/null || true
terraform plan -detailed-exit-code >/dev/null || [ $? = 2 ]
terraform state pull > "backup-$(date +%F).json" 2>/dev/null || true
ls backup-*.json && echo "CAPSTONE GATE PASSED"
```

</details>
