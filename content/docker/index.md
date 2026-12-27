# Docker Labs

The complete [Docker Workshop](https://docker.codewizard.co.il/) lab catalog: 22
hands-on labs plus 5 task collections, following the exact order of the workshop
Lab Index. No Kubernetes required, everything runs on Docker alone.

Every lab is self-contained: follow the README in each folder for detailed
steps, commands and explanations. The task collections give you extra exercises
with hints and solutions.

## What you need

- [Docker](https://docs.docker.com/get-docker/) installed (Docker Desktop or
  Docker Engine + Compose plugin)
- A terminal and a text editor
- No cloud account - everything runs locally

## Lab Index

| Lab | Topic |
|---|---|
| [01](01-DockerCli/README.md) | Docker CLI: run, manage and interact with containers |
| [02](02-DockerFile/README.md) | Dockerfile basics: build your first Node.js container image |
| [03](03-DockerFile-MultiStage/README.md) | Multi-stage Dockerfiles and lean build targets |
| [04](04-LocalRegistry/README.md) | Local registry: retag, push and pull images ([advanced variant](04-LocalRegistry/AdvancedLocalRegistry/README.md)) |
| [05](05-DockerCompose-Basics/README.md) | Docker Compose stack with WordPress and MariaDB |
| [06](06-DockerCompose-env/README.md) | Compose environments and env vars for dev and prod |
| [07](07-DockerCompose-fragments/README.md) | Compose fragments, includes and extends |
| [08](08-crictl/README.md) | Container runtime interface tooling with `crictl` |
| [09](09-dive-layers/README.md) | Image layers and visualizing them with Dive |
| [10](10-bake/README.md) | Docker Buildx Bake for multi-target builds |
| [11](11-Security-Trust/README.md) | Security and trust |
| [12](12-gvisor/README.md) | gVisor runtime profile and seccomp |
| [13](13-Cgroup/README.md) | CPU and memory limits with cgroups |
| [14](14-DockerDaemon/README.md) | Configuring and troubleshooting the Docker daemon |
| [15](15-Networking/README.md) | Bridge, host and overlay networks, ports and service discovery |
| [16](16-Advanced-Build/README.md) | BuildKit secrets, SSH mounts, caching and advanced builds |
| [17](17-Logging/README.md) | Container log drivers, aggregation and debugging |
| [18](18-Dockhand/README.md) | Dockhand: managing containers through a UI |
| [19](19-Ctr/README.md) | Containerd CLI (`ctr`): images, containers, namespaces and snapshots |
| [20](20-Crictl/README.md) | CRI debugging with `crictl` |
| [21](21-Nerdctl/README.md) | Nerdctl: build, run, compose and debug containers |
| [22](22-Hands-On/README.md) | Basic Docker hands-on: build, run and publish a Node.js server |

## Task collections

| Lab | Topic |
|---|---|
| [23](23-Docker-CLI-Tasks/README.md) | Docker CLI tasks |
| [24](24-DockerBasics/README.md) | Docker basics tasks |
| [25](25-DockerCompose/README.md) | Docker Compose tasks |
| [26](26-DockerFile/README.md) | Dockerfile tasks |
| [27](27-DockerNetwork/README.md) | Docker network tasks |

Imported from [nirgeier/Docker-Workshop](https://github.com/nirgeier/Docker-Workshop).
