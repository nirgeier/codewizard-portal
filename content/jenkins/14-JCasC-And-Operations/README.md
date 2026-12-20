# JCasC and Operations

Clicking through the UI does not scale: a rebuilt Jenkins is never quite the
same as the old one. **Jenkins Configuration as Code (JCasC)** stores the
whole configuration - users, permissions, credentials, tools, jobs - in YAML,
so Jenkins becomes reproducible, reviewable and restorable.

This lab replaces the old "run Jenkins with CASC" demo with a practical
operations setup: image + plugins + YAML, reload, backup and upgrade.

## Goals

- Build an image that installs plugins from a list
- Describe users, authorization, credentials and jobs in `jenkins.yaml`
- Reload the configuration without restarting
- Back up, restore and upgrade an instance safely

## Step 01 - The image

`Dockerfile`:

```dockerfile
FROM jenkins/jenkins:lts

USER root

# no setup wizard - JCasC owns the configuration
ENV JAVA_OPTS="-Djenkins.install.runSetupWizard=false"
ENV CASC_JENKINS_CONFIG="/var/jenkins_home/casc/jenkins.yaml"

# plugins from a pinned list
COPY plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli --plugin-file /usr/share/jenkins/ref/plugins.txt

USER jenkins
```

`plugins.txt` (`name:version` or just `name` for latest):

```text
configuration-as-code
git
workflow-aggregator
job-dsl
matrix-auth
credentials-binding
```

!!! note "Pin versions for reproducibility"
    `jenkins-plugin-cli` accepts `plugin:version` lines. Unpinned plugins move
    under you on every rebuild; pinned ones upgrade intentionally.

## Step 02 - The configuration

`casc/jenkins.yaml` (mounted into `/var/jenkins_home/casc/`):

```yaml
jenkins:
  systemMessage: "Jenkins - configured with JCasC"
  numExecutors: 2
  crumbIssuer:
    standard:
      excludeClientIPFromCrumb: true
  securityRealm:
    local:
      allowsSignup: false
      users:
        - id: "admin"
          password: "admin"
        - id: "dev"
          password: "dev"
  authorizationStrategy:
    globalMatrix:
      permissions:
        - "Overall/Administer:admin"
        - "Overall/Read:authenticated"
        - "Job/Build:authenticated"
        - "Job/Read:authenticated"
        - "Job/Cancel:authenticated"

credentials:
  system:
    domainCredentials:
      - credentials:
          - string:
              scope: GLOBAL
              id: demo-token
              secret: supersecret-demo-token
              description: Demo token managed by JCasC

unclassified:
  location:
    url: http://localhost:8080/

jobs:
  - script: >
      folder('labs')
  - script: >
      pipelineJob('labs/hello-job') {
        definition {
          cps {
            script("""\
              pipeline {
                agent any
                stages {
                  stage('Hello') {
                    steps { echo 'configured by JCasC' }
                  }
                }
              }""".stripIndent())
          }
        }
      }
```

The `jobs` section runs Job DSL scripts against the Job DSL plugin - Jenkins
creates (and keeps in sync) the folder and the pipeline on every reload.

!!! warning "Passwords in YAML"
    `password: "admin"` is fine for a lab. In real setups secrets come from
    environment variables or a secret store (`secret: "${DEMO_TOKEN}"` with
    the value injected from Vault/SOPS at container start).

## Step 03 - Compose and start

```yaml
services:
  jenkins:
    build: .
    container_name: jenkins
    user: root
    ports:
      - "8080:8080"
      - "50000:50000"
    volumes:
      - ./jenkins_home:/var/jenkins_home
      - ./casc:/var/jenkins_home/casc
      - /var/run/docker.sock:/var/run/docker.sock
```

```sh
docker compose up -d --build
docker logs -f jenkins     # watch for JCasC applying the configuration
```

Open http://localhost:8080 and log in as `admin`/`admin` - no wizard.

## Step 04 - Reload without restart

Edit `jenkins.yaml`, then *Manage Jenkins -> Configuration as Code -> Reload
existing configuration*. Errors in the YAML are reported there with the path
of the offending key - fix and reload again. The same works for validation:

*Manage Jenkins -> Configuration as Code -> View Configuration* shows the
effective configuration as YAML - a great way to learn the schema.

## Step 05 - Backup and restore

```sh
# stop writes, then archive the whole home
docker compose stop
tar czf jenkins-home-$(date +%F).tgz jenkins_home
docker compose start
```

```sh
# restore
docker compose down
mv jenkins_home jenkins_home.broken
tar xzf jenkins-home-2026-01-01.tgz
docker compose up -d
```

With JCasC you can also restore *selectively*: rebuild the container from the
Dockerfile and let the YAML recreate users, jobs and credentials - the home
then only needs to survive for build history.

## Step 06 - Upgrades

```sh
# 1. back up (previous step)
# 2. read the release notes / plugin compatibility for the target version
# 3. pull and recreate
docker compose pull
docker compose up -d
# 4. verify, then upgrade plugins in the YAML/plugins.txt intentionally
```

Use `safe-restart` (or *Manage Jenkins -> Safe Restart*) instead of a hard
restart while builds are running: it waits for them to finish.

## Summary

- JCasC turns Jenkins into a declarative system: image + plugins + YAML.
- Reload applies changes without a restart; validation shows the schema.
- Backups are the whole home; JCasC makes restores mostly reproducible.

## Exercise

1. Add a second user `qa` with read-only access and reload.
2. Add a credential through YAML instead of the UI and verify it appears under *Credentials*.
