# Volumes and Storage

- Understand why container filesystems are **ephemeral**.
- Persist data with **named volumes** and **bind mounts**.
- Share data between containers with volumes.
- Back up and remove volumes safely.

---

## What will we learn?

- The difference between a volume, a bind mount and `tmpfs`
- Why databases must not store data inside the container layer
- How to mount the same volume into several containers
- Inspecting, backing up and cleaning up volumes

---

## Prerequisites

- Lab 01 completed (running containers)

---

## 01. Containers are ephemeral

```sh
docker run --rm nginx:latest sh -c "echo data > /data.txt; cat /data.txt"
docker run --rm nginx:latest cat /data.txt
# cat: /data.txt: No such file or directory
```

Every `docker run` starts from the image. Anything written inside the
container is lost when it is removed.

---

## 02. Named volumes

A **volume** is managed by Docker and survives container removal:

```sh
docker volume create pgdata
docker run -d --name db \
  -e POSTGRES_PASSWORD=secret \
  -v pgdata:/var/lib/postgresql/data \
  postgres:16
docker volume inspect pgdata
```

The data lives in Docker's storage area, not in the container layer.

---

## 03. Bind mounts

A **bind mount** maps a host directory into the container - ideal for
development (edit on the host, the container sees it immediately):

```sh
docker run -d --name dev \
  -v "$PWD/src:/app/src" \
  myimage
```

Volumes are for data Docker owns; bind mounts are for code and configs you
own on the host.

---

## 04. Share a volume between containers

```sh
docker run -d --name writer -v shared:/data alpine sh -c "while true; do date >> /data/log.txt; sleep 2; done"
docker run --rm -v shared:/data alpine cat /data/log.txt
```

Both containers see the same file - that is how sidecars and log shippers
work.

---

## 05. Inspect, back up, clean up

```sh
docker volume ls
docker volume inspect pgdata
docker run --rm -v pgdata:/data alpine tar czf - /data > backup.tgz
docker volume rm pgdata
docker volume prune   # remove unused volumes
```

!!! warning
    `docker volume prune` deletes **every** volume no container references -
    including data you may still want.

---

## Hands-on Tasks

#### 01. Prove ephemerality

Show that data written inside a container disappears with it, then show it
survives with a volume.

#### Scenario:
  ◦ Without a volume: file gone after `rm`.
  ◦ With a volume: file still there in a second container.

**Hint:** run a container that writes a file, remove it, run another that
reads it.

<details>
<summary>Solution</summary>

```sh
# ephemeral - gone
docker run --rm alpine sh -c "echo x > /f.txt"
docker run --rm alpine cat /f.txt
# No such file

# with a volume - persists
docker volume create persisted
docker run --rm -v persisted:/data alpine sh -c "echo x > /data/f.txt"
docker run --rm -v persisted:/data alpine cat /data/f.txt
# x
docker volume rm persisted
```

</details>

#### 02. Share data between two containers

Write a file from one container and read it from another through a shared
named volume.

#### Scenario:
  ◦ The second container prints what the first wrote.

**Hint:** create one volume, mount it at the same path in both.

<details>
<summary>Solution</summary>

```sh
docker volume create shared
docker run --rm -v shared:/data alpine sh -c "echo hello > /data/msg.txt"
docker run --rm -v shared:/data alpine cat /data/msg.txt
# hello
docker volume rm shared
```

</details>

#### 03. Bind-mount host code

Run a container with a host directory mounted so edits on the host are
visible inside without rebuilding.

#### Scenario:
  ◦ A file you create on the host appears inside the container.

**Hint:** `-v "$PWD/mydir:/target"`.

<details>
<summary>Solution</summary>

```sh
mkdir -p ~/docker/bm && echo "host edit" > ~/docker/bm/file.txt
docker run --rm -v ~/docker/bm:/target alpine cat /target/file.txt
# host edit
```

</details>