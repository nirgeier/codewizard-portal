# Codewizard Terraform Labs - KillerCoda Scenario

KillerCoda scenario environment for the Codewizard Terraform Labs course
(labs 01-35 of `content/terraform`).

## Contents

```
killercoda/
├── Dockerfile              # Ubuntu 24.04 image with terraform/docker/kind/kubectl/helm
├── docker-compose.yml      # Local run of the scenario image
├── scripts/
│   ├── install-terraform.sh
│   ├── install-docker.sh
│   ├── install-kubectl.sh
│   ├── install-kind.sh
│   ├── install-helm.sh
│   ├── install-semaphore.sh  # Semaphore UI (CI/CD web UI)
│   ├── setup-motd.sh       # Installs the "Welcome to Codewizard Terraform Labs" MOTD
│   └── welcome.sh          # Shows the MOTD for every interactive shell
├── workspace/              # Starter terraform config copied to ~/terraform-labs
│   ├── main.tf
│   ├── variables.tf
│   └── outputs.tf
└── scenario/
    ├── index.json          # KillerCoda scenario definition
    ├── verify-step-01.sh   # Run-hook executed when the scenario starts
    └── step-*.md           # Scenario step texts

killercoda/scenario-lab-03/       # NEW: Lab 03 (CLI Workflow) scenario
├── index.json              # KillerCoda scenario definition (7 steps)
├── Dockerfile              # terraform 1.9 + bash + null/kubernetes plugin cache
├── docker-compose.yml      # Local run of the scenario image
├── prewarm.tf              # Provider declarations used to fill the cache
├── run-hook.sh             # Run-hook executed when the scenario starts
├── workspace/main.tf       # Starter configuration in ~/lab-03
└── step-*.md               # Scenario step texts (one per hands-on task)
```

## Build locally

```bash
cd killercoda
docker compose build
docker compose up -d
docker compose exec terraform-labs terraform version

# Semaphore UI is then reachable at http://localhost:3000
# (create an admin user inside the UI on first run)
```

## Lab 03 scenario

```bash
cd killercoda/scenario-lab-03
docker compose build
docker compose up -d
docker compose exec terraform-lab-03 terraform version

# Run the full loop the scenario teaches:
docker compose exec terraform-lab-03 \
  bash -c "cd /root/lab-03 && terraform init && terraform apply -auto-approve && terraform destroy -auto-approve"
```

## Deploy to KillerCoda

1. Push the built image to a registry KillerCoda can pull from, e.g.
   `docker tag codewizard/terraform-labs:latest <registry>/codewizard-terraform-labs:v1 && docker push ...`.
2. Commit this `killercoda/` folder to the repository that backs the
   KillerCoda universe (`index.json` lives in `scenario/`).
3. Make sure the `backend.imageId` in `scenario/index.json` matches the
   pushed image reference.

## MOTD

The welcome banner is defined in `scripts/setup-motd.sh` and installed to:

- `/etc/update-motd.d/00-codewizard` (dynamic MOTD, shown on login)
- `/etc/motd` (static MOTD)
- `/etc/profile.d/zz-codewizard-welcome.sh` (re-prints it for `docker exec`
  and non-login shells)