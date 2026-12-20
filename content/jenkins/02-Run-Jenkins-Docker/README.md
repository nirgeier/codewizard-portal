# Run Jenkins in Docker

In this lab you bring up a Jenkins controller with Docker Compose, walk through
the setup wizard and end with a ready-to-use instance at http://localhost:8080.

## Goals

- Run Jenkins as a container with a persistent `JENKINS_HOME`
- Complete the first-run setup (unlock, plugins, admin user)
- Understand the container/host volume mapping
- Keep the instance healthy across restarts and upgrades

## Prerequisites

- Docker with the Compose plugin (`docker compose version`)
- Ports 8080 (web) and 50000 (agent communication) free

## Step 01 - Create the project

```sh
mkdir -p ~/jenkins-labs && cd ~/jenkins-labs
docker pull jenkins/jenkins:lts
```

Create `docker-compose.yaml`:

```yaml
services:
  jenkins:
    image: jenkins/jenkins:lts
    container_name: jenkins
    # root is needed to use the host docker socket in later labs
    user: root
    ports:
      - "8080:8080"     # web UI / REST API
      - "50000:50000"   # inbound agents
    volumes:
      - ./jenkins_home:/var/jenkins_home
      - /var/run/docker.sock:/var/run/docker.sock
    restart: unless-stopped
```

!!! note "About the docker socket"
    Mounting `/var/run/docker.sock` lets pipelines build images with the host
    daemon - convenient for labs, but it gives the container root-equivalent
    power over the host. Use it only on machines you control; in production
    prefer dedicated build agents.

!!! note "About the data volume"
    `./jenkins_home` on the host is `/var/jenkins_home` in the container. It
    holds jobs, plugins, users, credentials and the encryption keys. Delete it
    and Jenkins is factory-fresh; back it up and you can restore everything.

## Step 02 - Start and unlock

```sh
docker compose up -d
docker logs -f jenkins        # wait for "Jenkins initial setup is required" (CTRL+C to stop watching)
```

The first boot generates an admin password:

```sh
docker exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword
```

Open http://localhost:8080 and paste it:

![](/assets/images/jenkins/jenkins-login.png)

## Step 03 - Install plugins

Choose **Install suggested plugins** - a curated set including Git, Pipeline,
credentials, SSH agents and the core UI plugins. Wait for the install to
finish; failures for optional plugins can be retried later from
*Manage Jenkins -> Plugins*.

![](/assets/images/jenkins/jenkins-welcome.png)

## Step 04 - Create the admin user

Create your first administrator. After this, the initial password in
`secrets/initialAdminPassword` is no longer needed.

![](/assets/images/jenkins/jenkins-admin-user.png)

## Step 05 - Finish the wizard

Set the Jenkins URL (keep http://localhost:8080 for the labs) and continue.

![](/assets/images/jenkins/jenkins-instance-configuration.png)

You now land on the Jenkins dashboard as an admin.

## Step 06 - Verify the setup

```sh
# The container is running
docker ps --filter name=jenkins

# Jenkins reports its version
curl -s http://localhost:8080/api/json | head -c 200

# Where does the data live?
docker exec jenkins ls /var/jenkins_home
```

Restarting is safe - everything lives in the mounted volume:

```sh
docker compose restart
```

## Common issues

| Symptom | Cause / fix |
| --- | --- |
| Page does not load | Container still booting (`docker logs jenkins`); or port 8080 taken |
| "Incorrect password" in the wizard | Use the *initialAdminPassword* file, not your later admin password |
| Permission errors on `jenkins_home` | The container user must own the folder; `user: root` avoids it in labs |
| Disk full after a few builds | Builds and plugins accumulate; clean `jenkins_home/jobs/*/builds` or raise storage |

## Summary

- Jenkins runs as a container with persistent state in one volume.
- The wizard configures plugins, the admin user and the URL.
- Everything you will do next lives under `JENKINS_HOME`.

## Exercise

1. Change the host port to 9090 (`ports: "9090:8080"`) and confirm the UI
   moves to http://localhost:9090.
2. Find the file that stores your admin user and the directory that stores
   installed plugins.
