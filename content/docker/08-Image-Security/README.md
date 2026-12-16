# Image Security

- Run containers as a **non-root** user.
- Scan images for vulnerabilities.
- Reduce the attack surface: minimal bases, pinned versions, read-only roots.
- Use secrets instead of baking credentials into images.

---

## What will we learn?

- Why `USER app` in a Dockerfile matters
- Reading a vulnerability scan and triaging it
- Distroless / slim / alpine base choices
- `--read-only`, `--cap-drop`, and secret handling

---

## Prerequisites

- Lab 03 completed (multi-stage builds)

---

## 01. Run as non-root

By default a container runs as **root** inside its namespace. Create a user
and switch to it:

```dockerfile
FROM node:20-slim
RUN groupadd -r app && useradd -r -g app app
WORKDIR /app
COPY --chown=app:app . .
USER app
CMD ["node", "server.js"]
```

If the container is compromised, the attacker is `app`, not root.

---

## 02. Scan an image

```sh
docker scout cves myapp:1.0
# or with trivy:
trivy image myapp:1.0
```

Triage: fix what you control (update the base, remove packages), accept what
you cannot, and record the decision.

---

## 03. Minimal bases

- `python:3.12-slim` - Debian slim: small, familiar, glibc.
- `alpine` - tiny, musl libc (some wheels need glibc).
- `gcr.io/distroless/base` - no shell, no package manager: smallest attack
  surface, but you cannot `exec` into it.

---

## 04. Runtime hardening flags

```sh
docker run --rm \
  --read-only \
  --cap-drop ALL \
  --security-opt no-new-privileges \
  myapp:1.0
```

- `--read-only` - the root filesystem is read-only.
- `--cap-drop ALL` - drop every Linux capability.
- `no-new-privileges` - processes cannot gain privileges via setuid.

---

## 05. Never bake secrets into images

```sh
# BAD:  ENV DB_PASSWORD=hunter2
# GOOD: pass at runtime
docker run -e DB_PASSWORD="$DB_PASSWORD" myapp:1.0
```

Images are pushed to registries and cached - assume anything inside them is
public. Use environment variables, mounted files, or a secrets manager.

---

## Hands-on Tasks

#### 01. Build a non-root image

Write a Dockerfile that creates a user and runs the app as it. Prove the
process is not root.

#### Scenario:
  ◦ `docker exec <c> id` prints the app user, not root.

**Hint:** `RUN useradd`, `USER app`.

<details>
<summary>Solution</summary>

```dockerfile
FROM alpine
RUN adduser -D app
USER app
CMD ["whoami"]
```

```sh
docker build -t nonroot .
docker run --rm nonroot
# app
```

</details>

#### 02. Scan and report

Scan one of your images and list the top three vulnerability classes found.

#### Scenario:
  ◦ You can name at least one High/Critical finding and its fix.

**Hint:** `docker scout cves <image>` or `trivy image <image>`.

<details>
<summary>Solution</summary>

```sh
docker scout cves python:3.12-slim
# Typical findings: OpenSSL / libexpat updates.
# Fix: rebuild on a newer patch of the base image.
```

</details>

#### 03. Run with hardened flags

Run a container read-only with all capabilities dropped and no new
privileges, and confirm it still works.

#### Scenario:
  ◦ The app starts and serves requests.
  ◦ Writing to the root filesystem fails.

**Hint:** `--read-only --cap-drop ALL --security-opt no-new-privileges`.

<details>
<summary>Solution</summary>

```sh
docker run -d --name hardened \
  --read-only --cap-drop ALL --security-opt no-new-privileges \
  -p 8080:80 nginx:latest
curl -I http://localhost:8080
docker rm -f hardened
```

</details>