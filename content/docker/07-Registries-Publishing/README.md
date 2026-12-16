# Registries and Publishing

- Tag images with a registry-friendly naming scheme.
- Log in, push and pull from a registry.
- Understand tags: `latest`, semantic versions, digests.
- Mirror and clean up images safely.

---

## What will we learn?

- How an image reference maps to a registry repository
- Why `latest` is a trap and what to tag with instead
- Pushing and pulling with `docker push` / `docker pull`
- Verifying what you pushed with a digest

---

## Prerequisites

- Lab 02 completed (building an image)
- A registry account (Docker Hub works; a local registry also works)

---

## 01. Anatomy of an image reference

```text
registry.example.com:5000/myteam/myapp:1.4.2
└──── registry ────┘└─ namespace ─┘└ name ┘└ tag ┘
```

- No registry → Docker Hub.
- No tag → `:latest`.
- No namespace → your account (on Docker Hub).

---

## 02. Tag and push

```sh
docker build -t myuser/myapp:1.4.2 .
docker login
docker push myuser/myapp:1.4.2
```

On another machine:

```sh
docker pull myuser/myapp:1.4.2
docker run --rm myuser/myapp:1.4.2
```

---

## 03. Tags: avoid latest

`latest` is mutable - two machines can pull "the same" tag and get different
images. Prefer immutable tags (a version or a git SHA):

```sh
docker build -t myuser/myapp:1.4.2 -t myuser/myapp:latest .
docker push myuser/myapp:1.4.2
docker push myuser/myapp:latest
```

Deploy by version; use `latest` only for convenience, never for production
rollbacks.

---

## 04. Digests: the real identity

Every image has a content-addressed **digest**:

```sh
docker image inspect myuser/myapp:1.4.2 --format '{{index .RepoDigests 0}}'
# myuser/myapp@sha256:abcd...
```

Pinning by digest (`myuser/myapp@sha256:...`) guarantees the exact bytes.

---

## 05. A local registry (no account needed)

```sh
docker run -d -p 5000:5000 --name registry registry:2
docker tag myapp:1.0 localhost:5000/myapp:1.0
docker push localhost:5000/myapp:1.0
curl http://localhost:5000/v2/_catalog
```

---

## Hands-on Tasks

#### 01. Push and pull on Docker Hub

Build an image, tag it for your Docker Hub account, push it, then pull it on
a "fresh" machine (remove the local image first).

#### Scenario:
  ◦ The image appears in your Hub repository.
  ◦ `docker pull` works after `docker rmi`.

**Hint:** `docker tag <user>/<app>:<ver>`, `docker login`, `docker push`.

<details>
<summary>Solution</summary>

```sh
docker build -t myuser/myapp:1.0.0 .
docker login
docker push myuser/myapp:1.0.0
docker rmi myuser/myapp:1.0.0
docker pull myuser/myapp:1.0.0
```

</details>

#### 02. Run a local registry and push to it

Start a local registry, push an image to it, and list the catalog.

#### Scenario:
  ◦ The catalog shows your repository.
  ◦ You can pull the image back from localhost.

**Hint:** `registry:2` on port 5000, tag with `localhost:5000/`.

<details>
<summary>Solution</summary>

```sh
docker run -d -p 5000:5000 --name registry registry:2
docker tag myapp:1.0 localhost:5000/myapp:1.0
docker push localhost:5000/myapp:1.0
curl http://localhost:5000/v2/_catalog
# {"repositories":["myapp"]}
docker stop registry && docker rm registry
```

</details>

#### 03. Pin by digest

Find the digest of a pushed image and run it by digest.

#### Scenario:
  ◦ `docker run <image>@sha256:...` starts the exact image.

**Hint:** `docker image inspect --format '{{index .RepoDigests 0}}'`.

<details>
<summary>Solution</summary>

```sh
docker image inspect myuser/myapp:1.0.0 --format '{{index .RepoDigests 0}}'
# myuser/myapp@sha256:abcd...
docker pull myuser/myapp@sha256:abcd...
docker run --rm myuser/myapp@sha256:abcd...
```

</details>