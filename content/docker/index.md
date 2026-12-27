# Docker Labs

The complete Docker lab catalog on CodeWizard Academy: the 10 core
[DockerLabs](https://github.com/nirgeier/DockerLabs) (01-10) followed by the
full [Docker Workshop](https://docker.codewizard.co.il/) catalog (11-37, 22
hands-on labs plus 5 task collections). No Kubernetes required, everything runs
locally on Docker alone.

Every lab is self-contained: follow the README in each folder for detailed
steps, commands and explanations. The core labs end with practice tasks; the
task collections give you extra exercises with hints and solutions.

## What you need

- [Docker](https://docs.docker.com/get-docker/) installed (Docker Desktop or
  Docker Engine + Compose plugin)
- A terminal and a text editor
- No cloud account - everything runs locally

## Core DockerLabs (01-10)

| Lab | Topic |
|---|---|
| [01](01-Images-Containers/README.md) | Images and containers: pull, run, inspect, remove |
| [02](02-First-Dockerfile/README.md) | Your first Dockerfile: build, tag, run |
| [03](03-Layers-Caching/README.md) | Image layers, caching and efficient builds |
| [04](04-Volumes-Storage/README.md) | Volumes, bind mounts and persistent data |
| [05](05-Networks-Communication/README.md) | Bridge networks and container communication |
| [06](06-Docker-Compose/README.md) | Multi-service stacks with Docker Compose |
| [07](07-Registries-Publishing/README.md) | Tagging, pushing and pulling from registries |
| [08](08-Image-Security/README.md) | Non-root users, scanning and hardening |
| [09](09-Docker-in-CI/README.md) | Building and testing images in CI |
| [10](10-Capstone/README.md) | Capstone: a full containerized stack |

## Docker Workshop labs (11-32)

| Lab | Topic |
|---|---|
| [11](11-DockerCli/README.md) | Docker CLI: run, manage and interact with containers |
| [12](12-DockerFile/README.md) | Dockerfile basics: build your first Node.js container image |
| [13](13-DockerFile-MultiStage/README.md) | Multi-stage Dockerfiles and lean build targets |
| [14](14-LocalRegistry/README.md) | Local registry: retag, push and pull images ([advanced variant](14-LocalRegistry/AdvancedLocalRegistry/README.md)) |
| [15](15-DockerCompose-Basics/README.md) | Docker Compose stack with WordPress and MariaDB |
| [16](16-DockerCompose-env/README.md) | Compose environments and env vars for dev and prod |
| [17](17-DockerCompose-fragments/README.md) | Compose fragments, includes and extends |
| [18](18-crictl/README.md) | Container runtime interface tooling with `crictl` |
| [19](19-dive-layers/README.md) | Image layers and visualizing them with Dive |
| [20](20-bake/README.md) | Docker Buildx Bake for multi-target builds |
| [21](21-Security-Trust/README.md) | Security and trust |
| [22](22-gvisor/README.md) | gVisor runtime profile and seccomp |
| [23](23-Cgroup/README.md) | CPU and memory limits with cgroups |
| [24](24-DockerDaemon/README.md) | Configuring and troubleshooting the Docker daemon |
| [25](25-Networking/README.md) | Bridge, host and overlay networks, ports and service discovery |
| [26](26-Advanced-Build/README.md) | BuildKit secrets, SSH mounts, caching and advanced builds |
| [27](27-Logging/README.md) | Container log drivers, aggregation and debugging |
| [28](28-Dockhand/README.md) | Dockhand: managing containers through a UI |
| [29](29-Ctr/README.md) | Containerd CLI (`ctr`): images, containers, namespaces and snapshots |
| [30](30-Crictl/README.md) | CRI debugging with `crictl` |
| [31](31-Nerdctl/README.md) | Nerdctl: build, run, compose and debug containers |
| [32](32-Hands-On/README.md) | Basic Docker hands-on: build, run and publish a Node.js server |

## Docker Workshop task collections (33-37)

| Lab | Topic |
|---|---|
| [33](33-Docker-CLI-Tasks/README.md) | Docker CLI tasks |
| [34](34-DockerBasics/README.md) | Docker basics tasks |
| [35](35-DockerCompose/README.md) | Docker Compose tasks |
| [36](36-DockerFile/README.md) | Dockerfile tasks |
| [37](37-DockerNetwork/README.md) | Docker network tasks |

Imported from [nirgeier/DockerLabs](https://github.com/nirgeier/DockerLabs)
and [nirgeier/Docker-Workshop](https://github.com/nirgeier/Docker-Workshop).
