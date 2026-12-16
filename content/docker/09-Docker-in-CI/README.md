# Docker in CI

- Build and test images automatically on every change.
- Use BuildKit cache mounts and registry caching for fast CI builds.
- Run container-based tests in the pipeline.
- Publish images with immutable tags.

---

## What will we learn?

- A GitHub Actions workflow that builds, tests and pushes
- Caching: `--cache-from` / `--cache-to` and BuildKit
- Why CI should build once and promote the same image
- Linting Dockerfiles with hadolint

---

## Prerequisites

- Lab 02 and Lab 07 completed (building, registries)
- A repository with GitHub Actions enabled

---

## 01. A build-and-test workflow

```yaml
name: docker
on: [push]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: docker build -t myapp:${{ github.sha }} .
      - run: docker run --rm myapp:${{ github.sha }} --version
```

Tagging with the commit SHA gives every build a unique, traceable image.

---

## 02. Cache in CI

Without cache, every CI build is cold. With BuildKit:

```yaml
      - uses: docker/setup-buildx-action@v3
      - uses: docker/build-push-action@v6
        with:
          push: false
          tags: myapp:${{ github.sha }}
          cache-from: type=gha
          cache-to: type=gha,mode=max
```

`type=gha` stores the cache in GitHub Actions cache - rebuilds reuse layers.

---

## 03. Test the image, not just the code

Run the image in CI exactly as production will:

```yaml
      - run: |
          docker run -d --name app -p 8080:80 myapp:${{ github.sha }}
          curl --retry 5 --retry-connrefused http://localhost:8080/health
```

This catches "works on my machine" regressions before merge.

---

## 04. Lint the Dockerfile

```yaml
      - uses: hadolint/hadolint-action@v3
        with:
          dockerfile: Dockerfile
```

hadolint catches common mistakes: missing `.dockerignore`, `latest` tags,
running as root, unpinned versions.

---

## 05. Build once, promote the same image

Never rebuild for production. Build in CI, push with an immutable tag, and
deploy **that exact digest**:

```sh
docker push myuser/myapp:${{ github.sha }}
# deploy myuser/myapp@sha256:... (the digest of that build)
```

---

## Hands-on Tasks

#### 01. Write a CI workflow that builds and tests

Create a GitHub Actions workflow that builds the image and runs a smoke test
inside it.

#### Scenario:
  ◦ The workflow builds on push.
  ◦ The smoke test step passes.

**Hint:** `docker build`, then `docker run --rm <image> --version`.

<details>
<summary>Solution</summary>

```yaml
name: docker
on: [push]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: docker build -t myapp:${{ github.sha }} .
      - run: docker run --rm myapp:${{ github.sha }} --version
```

</details>

#### 02. Add BuildKit cache

Enable `cache-from`/`cache-to` with `type=gha` and confirm the second build
is faster.

#### Scenario:
  ◦ The workflow uses build-push-action with gha cache.
  ◦ Re-running the workflow reuses layers.

**Hint:** `setup-buildx-action` + `build-push-action` with `cache-from`.

<details>
<summary>Solution</summary>

```yaml
      - uses: docker/setup-buildx-action@v3
      - uses: docker/build-push-action@v6
        with:
          push: false
          tags: myapp:${{ github.sha }}
          cache-from: type=gha
          cache-to: type=gha,mode=max
```

</details>

#### 03. Lint with hadolint

Add hadolint to the workflow and fix the findings it reports.

#### Scenario:
  ◦ hadolint runs and passes (or you fixed its findings).

**Hint:** `hadolint/hadolint-action@v3`.

<details>
<summary>Solution</summary>

```yaml
      - uses: hadolint/hadolint-action@v3
        with:
          dockerfile: Dockerfile
```

Common fixes: add `.dockerignore`, pin base versions, add `USER`.

</details>