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

- Labs 01 and 19 completed (the CLI loop and native tests)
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

> [!important]
> `concurrency` plus backend **state locking** (Lab 18) are what make
> automated applies safe. Never run apply from two places without them.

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

## Hands-on Tasks

#### 01. Write the gate workflow locally

Create the fmt/validate/test/plan workflow file in a scratch repo and
validate its YAML syntax.

#### Scenario:
  ◦ The file exists at `.github/workflows/terraform.yml`.
  ◦ `python3 -c "import yaml; yaml.safe_load(open(...))"` parses it.

**Hint:** copy section 01; PyYAML or `ruby -ryaml` checks syntax.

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

**Hint:** the four commands from the workflow, run by hand.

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

**Hint:** `concurrency: terraform-apply` at job level + `cancel-in-progress: false`.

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

**Hint:** `strategy.matrix.env` + `workspace select || workspace new`.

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

**Hint:** `actions/upload-artifact@v4` with the plan path.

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