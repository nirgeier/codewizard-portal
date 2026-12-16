# Your First Dockerfile

- Write a Dockerfile that turns an app into an image.
- Understand the core instructions: `FROM`, `COPY`, `RUN`, `CMD`, `WORKDIR`.
- Build an image with `docker build` and run what you built.
- Learn the difference between `CMD` and `RUN`.

---

## What will we learn?

- The anatomy of a Dockerfile, instruction by instruction
- Why `COPY` comes after `RUN` for cheap rebuilds
- `CMD` (what the container runs) vs `RUN` (what the build runs)
- Tagging images so you can find them again

---

## Prerequisites

- Docker installed and Lab 01 completed (containers, images)
- A text editor

---

## 01. A minimal Dockerfile

Create a directory with a tiny app:

```sh
mkdir hello-docker && cd hello-docker
cat > app.py <<'EOF'
print("hello from a container")
EOF
```

Write the Dockerfile:

```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY app.py .
CMD ["python", "app.py"]
```

- `FROM` - the base image everything builds on.
- `WORKDIR` - the directory subsequent instructions run in (created if
  missing).
- `COPY` - copy files from the build context into the image.
- `CMD` - the command that runs when the container starts.

---

## 02. Build and run

```sh
docker build -t hello .
docker run --rm hello
# hello from a container
```

- `-t hello` tags the image `hello:latest`.
- `.` is the **build context**: the files Docker is allowed to copy.

---

## 03. RUN vs CMD

- `RUN` executes a command **during the build** and commits the result as a
  new layer: `RUN pip install flask`.
- `CMD` sets the command that runs **when the container starts**:
  `CMD ["python", "app.py"]`.

A common mistake is putting install steps in `CMD` - they would re-run on
every start instead of being baked into the image.

---

## 04. .dockerignore

Just like `.gitignore`, but for the build context. Without it, Docker sends
everything in the directory - including `.git`, `node_modules` and secrets -
to the daemon.

```text
.git
__pycache__
*.pyc
.env
```

---

## Hands-on Tasks

#### 01. Build and run your first image

Write a Dockerfile for a "hello" script, build it as `hello`, and run it.

#### Scenario:
  ◦ `docker run --rm hello` prints the greeting.
  ◦ `docker images` lists `hello`.

**Hint:** `FROM python:3.12-slim`, `COPY`, `CMD`.

<details>
<summary>Solution</summary>

```sh
mkdir -p ~/docker/hello && cd ~/docker/hello
cat > app.py <<'EOF'
print("hello from a container")
EOF
cat > Dockerfile <<'EOF'
FROM python:3.12-slim
WORKDIR /app
COPY app.py .
CMD ["python", "app.py"]
EOF
docker build -t hello .
docker run --rm hello
```

</details>

#### 02. Add a dependency

Extend the image so the app imports a third-party package, and prove the
dependency is baked in (not installed at runtime).

#### Scenario:
  ◦ The package is installed during `build`, not `run`.
  ◦ The container starts and prints the result.

**Hint:** `RUN pip install <pkg>` before `CMD`.

<details>
<summary>Solution</summary>

```dockerfile
FROM python:3.12-slim
WORKDIR /app
RUN pip install --no-cache-dir requests
COPY app.py .
CMD ["python", "-c", "import requests; print('requests', requests.__version__)"]
```

```sh
docker build -t hello-deps .
docker run --rm hello-deps
# requests 2.32.x
```

</details>

#### 03. Use .dockerignore

Add a `.dockerignore` and verify the ignored file is not in the image.

#### Scenario:
  ◦ The build context no longer contains the ignored file.
  ◦ `docker history` or an `exec` shows the file is absent.

**Hint:** list the file name in `.dockerignore`, rebuild, then check inside
the container.

<details>
<summary>Solution</summary>

```sh
echo "secret.txt" > secret.txt
printf "secret.txt\n" > .dockerignore
docker build -t hello-ignore .
docker run --rm hello-ignore ls /app
# app.py   (secret.txt is NOT there)
```

</details>