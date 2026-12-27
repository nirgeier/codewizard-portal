# Image Layers and Caching

- Understand that every Dockerfile instruction creates a **layer**.
- Exploit the build cache: order instructions so cheap changes stay cheap.
- Read `docker history` to see what is inside an image.
- Shrink images with multi-stage builds.

---

## What will we learn?

- Why layer order controls rebuild speed
- How `COPY` of a changed file invalidates the cache from that point on
- Multi-stage builds: build with everything, ship with almost nothing
- The `docker history` and `docker image inspect` tools

---

## Prerequisites

- Lab 02 completed (building an image)

---

## 01. Every instruction is a layer

```dockerfile
FROM python:3.12-slim     # layer 1
RUN pip install requests  # layer 2
COPY app.py .             # layer 3
CMD ["python", "app.py"]  # layer 4 (metadata)
```

Each layer is a read-only filesystem diff. Layers are stacked and shared
between images - that is why two images based on the same `FROM` do not
duplicate the base.

---

## 02. The cache and instruction order

Docker caches each layer. When you rebuild, Docker reuses cached layers
until an instruction changes:

```dockerfile
COPY requirements.txt .
RUN pip install -r requirements.txt   # cached if requirements.txt unchanged
COPY . .                              # changes often - comes LAST on purpose
```

If you `COPY . .` **before** installing dependencies, every source change
invalidates the dependency layer and rebuilds everything. Order from
**least** to **most** frequently changing.

---

## 03. Multi-stage builds

Ship only what the app needs, not the toolchain:

```dockerfile
FROM python:3.12 AS build
WORKDIR /app
COPY requirements.txt .
RUN pip install --prefix=/install -r requirements.txt

FROM python:3.12-slim
WORKDIR /app
COPY --from=build /install /usr/local
COPY app.py .
CMD ["python", "app.py"]
```

The final image contains the runtime but not the build dependencies.

---

## 04. Inspect an image

```sh
docker history hello
docker image inspect hello --format '{{.Size}}'
```

`history` lists every layer with its size and the command that created it.

---

## Hands-on Tasks

#### 01. Order instructions for cache efficiency

Write a Dockerfile for a Python app whose dependencies change rarely, so a
source edit does not reinstall them. Prove it with two builds.

#### Scenario:
  ◦ The second build reuses the dependency layer (cached).
  ◦ Only the `COPY` layer is rebuilt.

**Hint:** copy `requirements.txt` and install before copying the source.

<details>
<summary>Solution</summary>

```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["python", "app.py"]
```

```sh
docker build -t cached-app .        # builds everything
# edit app.py only
docker build -t cached-app .        # "Using cache" for the install layer
```

</details>

#### 02. Shrink an image with a multi-stage build

Build an image in two stages so the final image is smaller than a single-
stage equivalent.

#### Scenario:
  ◦ The final image contains the app but not the build toolchain.
  ◦ `docker history` shows the smaller size.

**Hint:** `FROM ... AS build`, then a clean final stage with
`COPY --from=build`.

<details>
<summary>Solution</summary>

```dockerfile
FROM python:3.12 AS build
WORKDIR /app
COPY app.py .

FROM python:3.12-slim
WORKDIR /app
COPY --from=build /app /app
CMD ["python", "/app/app.py"]
```

Compare sizes:

```sh
docker images | grep -E "single|multi"
```

</details>

#### 03. Read docker history

Pick any image you built and list its layers with sizes.

#### Scenario:
  ◦ You can name the layer that takes the most space and why.

**Hint:** `docker history <image>`.

<details>
<summary>Solution</summary>

```sh
docker history hello
# typically the RUN pip install layer is largest
docker image inspect hello --format '{{.Size}}'
```

</details>