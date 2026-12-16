# CI/CD

- Humans should not be the only ones running `terraform apply`. A pipeline
  gives you: formatting gates, plan review, locked applies and audit trails.
- The canonical pattern: **plan on every PR** (comment the plan), **apply on
  merge** to the default branch - with state locking protecting concurrency.
- `terraform` in CI needs: checkout, init (with credentials for the backend
  and providers), and a workspace per environment.
- This lab builds the pipeline as code - the same GitHub Actions workflow
  you would commit to any Terraform repo.

---

## What will we learn?

- The three-stage pipeline: fmt/validate/test → plan → apply
- Pull request vs push triggers and path filters
- Concurrency groups + state locking = no corrupted state
- Reviewing a plan artifact before it is applied

---

## Prerequisites

- Labs 03 and 32 completed (the CLI loop and native tests)
- Any Git host account (we use GitHub Actions syntax here)

---

## 01. The gate workflow (every PR)

```yaml
# .github/workflows/terraform.yml
name: Terraform

on:
  pull_request:
    paths: ["infrastructure/**"]

jobs:
  gate:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: infrastructure
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3

      - name: Format check
        run: terraform fmt -check -recursive

      - name: Init
        run: terraform init -backend=false

      - name: Validate
        run: terraform validate

      - name: Test
        run: terraform test

      - name: Plan
        run: terraform plan -no-color -out=tf.plan
```

---

## 02. The apply workflow (merge to main)

```yaml
  apply:
    if: github.ref == 'refs/heads/main'
    needs: gate
    runs-on: ubuntu-latest
    concurrency: terraform-apply   # one apply at a time, ever
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
      - run: terraform init
      - run: terraform apply -auto-approve
```

!!! important
    `concurrency` plus backend **state locking** (Lab 13) are what make
    automated applies safe. Never run apply from two places without them.

---

## 03. Plans as review artifacts

Save the plan, upload it as an artifact, and let reviewers see exactly what
merge will do:

```yaml
      - run: terraform plan -out=tf.plan
      - uses: actions/upload-artifact@v4
        with:
          name: tfplan
          path: infrastructure/tf.plan
```

---

## 04. Environments

One workflow, two applies: matrix or separate jobs per environment, each
with its own workspace/backend key:

```yaml
    strategy:
      matrix:
        env: [dev, prod]
```

```sh
terraform workspace select ${{ matrix.env }} || \
  terraform workspace new ${{ matrix.env }}
```

---

## 05. Credentials in CI - short-lived beats static

The pipeline needs credentials for TWO things: the state backend and the
providers.

```yaml
permissions:
  contents: read
  id-token: write      # required for OIDC federation
```

- **OIDC federation** (preferred): the CI job exchanges its identity token
  for short-lived cloud credentials - no secrets stored in the repo.
  - AWS: `role-to-assume` in `aws-actions/configure-aws-credentials`
  - GCP: `google-github-actions/auth` with `workload_identity_provider`
  - Azure: `azure/login` with federated credentials
- **Static keys** (fallback): store in GitHub secrets
  (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`) and pass as env.
- Terraform Cloud: `TF_TOKEN_app_terraform_io` as an env secret.
- Kubernetes backend/provider: write the kubeconfig from a secret to a
  file and point `KUBECONFIG` at it.

!!! warning
    Never `echo` credentials or run `terraform plan` without `-no-color` into
    logs where secrets might leak. State and plan files can contain plaintext
    secrets - treat artifacts as confidential.

---

## 06. Applying the exact plan that was reviewed

```yaml
      - run: terraform plan -no-color -out=tf.plan
      - run: terraform apply tf.plan      # applies exactly the saved plan
```

Why this matters: `terraform apply -auto-approve` re-runs plan at apply
time - if main moved or someone changed the cluster since review, you apply
something nobody reviewed. Applying the saved plan file guarantees
what-you-reviewed-is-what-you-applied.

```sh
terraform show -no-color tf.plan        # inspect a saved plan
```

!!! note
    Plan files are binary, machine-specific and may contain secrets: upload
    them as private artifacts and never commit them.

---

## 07. Scheduled drift detection

A nightly job that plans and reports:

```yaml
on:
  schedule:
    - cron: "0 3 * * *"     # 03:00 UTC daily

jobs:
  drift:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
      - run: terraform init
      - run: |
          terraform plan -detailed-exitcode -no-color
          echo "exit: $?"
        continue-on-error: true
```

`-detailed-exitcode` exit codes:

| Code | Meaning |
|---|---|
| 0 | no changes - no drift |
| 1 | error |
| 2 | changes present - drift or pending edits |

```sh
terraform plan -detailed-exitcode; echo $?
terraform apply -refresh-only    # accept reality into state (no infra change)
```

---

## 08. Workflow details that bite

| Detail | Why |
|---|---|
| `-input=false` | CI has no TTY - prompts hang the job |
| `-lock-timeout=5m` | fail fast with info instead of waiting forever |
| `setup-terraform` with `terraform_wrapper: false` | the wrapper mangles output/exit codes |
| `concurrency.group` per env + `cancel-in-progress: false` | never cancel a half-finished apply |
| path filters (`paths:`) | doc-only changes should not trigger infra jobs |
| GitHub environments with required reviewers | the human approval gate for prod |
| `terraform fmt -check` first | fails in seconds - cheapest gate |
| cache `.terraform/providers` | saves minutes per run |

```yaml
      - uses: actions/cache@v4
        with:
          path: infrastructure/.terraform/providers
          key: tf-providers-${{ hashFiles('infrastructure/.terraform.lock.hcl') }}
```

---

## 09. Common CI failures

| Error | Cause | Fix |
|---|---|---|
| `No value for required variable` | variable not set in CI | pass `-var`, tfvars, or `TF_VAR_*` env |
| `Error acquiring the state lock` | a previous run crashed mid-apply | inspect lock info, then `force-unlock` after verifying |
| `Backend initialization required` | backend config changed or never initialized | `terraform init` in the job |
| `Could not retrieve the list of available versions` | no network/provider creds | check registry reachability and proxy |
| plan shows unrelated changes | drift since last apply | review - maybe someone applied manually |
| apply cancelled mid-way | concurrency `cancel-in-progress: true` | set it to false |

---

## 10. Plan gates, artifacts and drift detection

The safe CI pattern separates **plan** (every PR) from **apply** (merge
to main, with approval):

```yaml
# .github/workflows/terraform.yml (shape)
jobs:
  plan:
    runs-on: ubuntu-latest
    steps:
      - uses: hashicorp/setup-terraform@v3
      - run: terraform init
      - run: terraform plan -out=tfplan
      - uses: actions/upload-artifact@v4
        with: { name: tfplan, path: tfplan }

  apply:
    if: github.ref == 'refs/heads/main'
    needs: plan
    environment: production        # <- manual approval gate
    steps:
      - uses: actions/download-artifact@v4
      - run: terraform apply tfplan
```

- The uploaded `tfplan` artifact is the *exact* plan reviewers saw;
  applying it guarantees "what you reviewed is what you get".
- A **drift detector** is a cron job that runs `terraform plan
  -detailed-exit-code`: exit 0 = no changes, 2 = drift found, 1 = error.

```sh
terraform plan -detailed-exit-code
case $? in
  0) echo "no drift" ;;
  2) echo "DRIFT - opening issue" ;;
  *) echo "plan failed" ;;
esac
```

---

## Hands-on Tasks

#### 01. Write the gate workflow locally

Create the fmt/validate/test/plan workflow file in a scratch repo and
validate its YAML syntax.

#### Scenario:
  ◦ The file exists at `.github/workflows/terraform.yml`.
  ◦ `python3 -c "import yaml; yaml.safe_load(open(...))"` parses it.

!!! tip "Hint"
    copy section 01; PyYAML or `ruby -ryaml` checks syntax.

<details>
<summary>Solution</summary>

```sh
mkdir -p ~/tf/20-cicd/.github/workflows && cd ~/tf/20-cicd
# write the gate workflow from section 01 into
# .github/workflows/terraform.yml

python3 -c "import yaml,sys; yaml.safe_load(open('.github/workflows/terraform.yml')); print('YAML OK')"
# YAML OK
```

(If PyYAML is missing: `pip install pyyaml`, or eyeball against section 01.)

</details>

#### 02. Run the gate commands locally, in order

Execute exactly what the pipeline would run, from a clean checkout-like
directory - this is the pre-flight for any CI failure.

#### Scenario:
  ◦ `fmt -check -recursive` exits 0.
  ◦ `validate` and `test` pass; `plan -out` produces a plan file.

!!! tip "Hint"
    the four commands from the workflow, run by hand.

<details>
<summary>Solution</summary>

```sh
cd ~/tf/19-test-project   # or any project with a test file

terraform fmt -check -recursive && echo "fmt OK"
terraform init -backend=false >/dev/null
terraform validate
terraform test | tail -1
terraform plan -no-color -out=tf.plan | tail -2
ls -la tf.plan
```

</details>

#### 03. Add the concurrency guard

Extend the apply job with a `concurrency` group and explain (in a comment)
what race it prevents.

#### Scenario:
  ◦ Two simultaneous merges can never run apply concurrently.
  ◦ The comment names state corruption / lock contention.

!!! tip "Hint"
    `concurrency: terraform-apply` at job level + `cancel-in-progress: false`.

<details>
<summary>Solution</summary>

```yaml
  apply:
    needs: gate
    runs-on: ubuntu-latest
    concurrency:
      group: terraform-apply
      cancel-in-progress: false   # never cancel a half-finished apply
    steps:
      # ... init + apply
```

What it prevents: two applies racing on one state file - one would fail on
the lock (or worse, without locking, interleave writes and corrupt state).

</details>

#### 04. Wire environments with a matrix

Add a `dev`/`prod` matrix to the apply job with workspace selection per
environment.

#### Scenario:
  ◦ The job runs twice: once per env.
  ◦ Each run selects (or creates) its workspace before init.

!!! tip "Hint"
    `strategy.matrix.env` + `workspace select || workspace new`.

<details>
<summary>Solution</summary>

```yaml
  apply:
    needs: gate
    strategy:
      matrix:
        env: [dev, prod]
    runs-on: ubuntu-latest
    concurrency:
      group: terraform-apply-${{ matrix.env }}
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
      - run: terraform init
      - run: |
          terraform workspace select ${{ matrix.env }} || \
          terraform workspace new ${{ matrix.env }}
      - run: terraform apply -auto-approve
```

Note: the concurrency group is now per-env - dev and prod may apply in
parallel, but each env serializes against itself.

</details>

#### 05. Plan-as-artifact review flow

Add plan upload to the gate workflow and describe the review rule: what a
human must confirm before merge.

#### Scenario:
  ◦ The gate uploads `tf.plan` as an artifact.
  ◦ Your review rule: "the applied plan must equal the reviewed plan".

!!! tip "Hint"
    `actions/upload-artifact@v4` with the plan path.

<details>
<summary>Solution</summary>

```yaml
      - name: Plan
        run: terraform plan -no-color -out=tf.plan

      - name: Upload plan
        uses: actions/upload-artifact@v4
        with:
          name: tfplan
          path: infrastructure/tf.plan
          retention-days: 5
```

Review rule: before merging, a reviewer downloads the artifact and confirms
the apply step will run `terraform apply tf.plan`-equivalent changes - no
"approve anyway" applies. (For strict equality, the apply job can re-download
and apply the exact saved plan.)

</details>

#### 06. Use detailed-exit-code as a drift detector

Run `terraform plan -detailed-exit-code` and interpret the exit code in a
small script - the shape of a cron-based drift alarm.

#### Scenario:
  ◦ Clean state: exit 0.
  ◦ After manual drift: exit 2.

!!! tip "Hint"
    `echo $?` right after the plan.

<details>
<summary>Solution</summary>

```sh
terraform plan -detailed-exit-code >/dev/null; echo "clean: $?"
# drift by hand (kubectl edit / delete a resource), then:
terraform plan -detailed-exit-code >/dev/null; echo "drift: $?"
# 0 then 2
```

</details>

#### 07. Review a saved plan before applying

Produce a plan file, inspect it with `terraform show`, and apply exactly
that file - the review-then-apply contract CI enforces.

#### Scenario:
  ◦ `terraform show tfplan` renders the human-readable plan.
  ◦ `terraform apply tfplan` applies without re-planning.

!!! tip "Hint"
    `terraform plan -out=tfplan` then `terraform show tfplan | head`.

<details>
<summary>Solution</summary>

```sh
terraform plan -out=tfplan >/dev/null
terraform show tfplan | head -15      # exactly what reviewers would read
terraform apply tfplan >/dev/null
rm tfplan
```

</details>

#### 08. Write the workflow file for this repo

Create a GitHub Actions workflow that plans on pull_request and applies
on main behind an environment gate - using the pieces from this lab.

#### Scenario:
  ◦ The YAML is valid and contains both jobs.
  ◦ The apply job references the plan artifact and an environment.

!!! tip "Hint"
    copy the shape from the section, adjust names/paths.

<details>
<summary>Solution</summary>

```sh
mkdir -p .github/workflows
cat > .github/workflows/terraform.yml <<'EOF'
name: terraform
on:
  pull_request: {}
  push: { branches: [main] }
jobs:
  plan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
      - run: terraform init
      - run: terraform plan -out=tfplan
      - uses: actions/upload-artifact@v4
        with: { name: tfplan, path: tfplan }
  apply:
    if: github.ref == 'refs/heads/main'
    needs: plan
    environment: production
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
      - uses: actions/download-artifact@v4
        with: { name: tfplan }
      - run: terraform init
      - run: terraform apply tfplan
EOF
# validate the YAML shape (yq/python) before committing
```

</details>
