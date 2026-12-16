# Images and Containers

- Understand the difference between an **image** (a read-only template) and a
  **container** (a running instance of an image).
- Pull images from a registry, run them, and inspect what Docker created.
- Learn the daily container commands: `ps`, `logs`, `exec`, `stop`, `rm`.
- Clean up containers, images and volumes safely.

---

## What will we learn?

- How `docker run` turns an image into a running process
- The lifecycle: create → start → stop → remove
- Where to look when a container misbehaves (`logs`, `inspect`, `exec`)
- The difference between `stop` and `kill`, and between `rm` and `rmi`

---

## Prerequisites

- Docker installed (`docker --version`)
- A terminal

---

## 01. Pull and run an image

`docker run` does three things in one step: pull the image if it is missing,
create a container from it, and start it.

```sh
docker pull nginx:latest
docker run --name web -d -p 8080:80 nginx:latest
curl -I http://localhost:8080
```

- `-d` runs the container in the background (detached).
- `-p 8080:80` publishes the container's port 80 on your host's port 8080.
- `--name web` gives the container a memorable name instead of a random one.

Check that it responds:

```sh
docker ps
curl http://localhost:8080 | head -5
```

---

## 02. The container lifecycle

```sh
docker ps                 # running containers
docker ps -a              # ... including stopped ones
docker logs web           # what the container printed
docker stop web           # graceful stop (SIGTERM, then SIGKILL)
docker start web          # start it again
docker rm web             # remove the (stopped) container
docker run --rm nginx:latest echo hi   # one-shot: auto-removed
```

A container is **not** a virtual machine - it is a process with its own
filesystem, network and PID namespace. When the main process exits, the
container stops.

---

## 03. exec: work inside a running container

```sh
docker run -d --name shell-demo nginx:latest
docker exec -it shell-demo bash
# you are now inside the container
ls /usr/share/nginx/html
exit
```

`exec` is how you debug a running container: inspect files, run one-off
commands, open a shell.

---

## 04. Inspect what Docker created

```sh
docker inspect web | head -30
docker inspect --format '{{.State.Status}}' web
docker images
docker volume ls
```

`inspect` prints the full JSON record: image, config, network, mounts,
restart policy and state.

---

## 05. Clean up

```sh
docker rm -f web          # force-remove a running container
docker rmi nginx:latest   # remove the image (if no containers use it)
docker system df          # disk usage by images/containers/volumes
docker container prune    # remove all stopped containers
docker image prune        # remove dangling images
```

!!! warning
    `docker system prune -a` removes **all** unused images, not just
    dangling ones - it can be destructive on a shared machine.

---

## Hands-on Tasks

#### 01. Run, inspect and remove a container

Run `nginx:latest` detached with a name, verify it responds on a published
port, then remove it completely.

#### Scenario:
  ◦ `docker ps` shows your container while it runs.
  ◦ `curl` on the published port returns HTML.
  ◦ After `docker rm -f`, `docker ps -a` no longer lists it.

**Hint:** `docker run -d --name <name> -p <host>:<container> <image>`.

<details>
<summary>Solution</summary>

```sh
docker run -d --name web-demo -p 8080:80 nginx:latest
docker ps
curl -I http://localhost:8080
docker rm -f web-demo
docker ps -a | grep web-demo   # no output - gone
```

</details>

#### 02. Run a one-shot container

Use `docker run --rm` to execute a command in a temporary container that is
removed automatically.

#### Scenario:
  ◦ The command output is printed.
  ◦ `docker ps -a` shows nothing afterwards.

**Hint:** `docker run --rm alpine echo hello`.

<details>
<summary>Solution</summary>

```sh
docker run --rm alpine echo hello
# hello
docker ps -a | grep alpine   # no output - removed automatically
```

</details>

#### 03. Debug a container with exec

Start a container, open a shell inside it with `exec`, list a directory and
exit.

#### Scenario:
  ◦ You can name the directory that holds nginx's static files.

**Hint:** `docker exec -it <name> bash`, then `ls`.

<details>
<summary>Solution</summary>

```sh
docker run -d --name shell-demo nginx:latest
docker exec -it shell-demo bash
ls /usr/share/nginx/html
# index.html  50x.html
exit
docker rm -f shell-demo
```

</details>

#### 04. Inspect state and network

Run a container and use `docker inspect` to answer: what is its state, what
IP did Docker assign, and which image was it created from?

#### Scenario:
  ◦ You can print the state and IP with `--format`.

**Hint:** `docker inspect --format '{{.State.Status}}' <name>`.

<details>
<summary>Solution</summary>

```sh
docker run -d --name inspect-demo nginx:latest
docker inspect --format '{{.State.Status}}' inspect-demo
# running
docker inspect --format '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' inspect-demo
docker inspect --format '{{.Config.Image}}' inspect-demo
# nginx:latest
docker rm -f inspect-demo
```

</details>