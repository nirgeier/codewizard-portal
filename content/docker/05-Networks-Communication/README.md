# Networks and Container Communication

- Understand the default **bridge** network and when it is not enough.
- Create user-defined networks so containers reach each other by name.
- Publish ports and control who can reach them.
- Debug connectivity between containers.

---

## What will we learn?

- Why the default bridge does **not** do DNS by name
- How user-defined networks give containers name resolution
- `-p` vs `--network` vs `EXPOSE`
- Isolating sensitive containers on their own network

---

## Prerequisites

- Lab 01 completed (running containers)

---

## 01. The default bridge

Containers on the default `bridge` network can reach the internet but **cannot
resolve each other by name** - you must use IP addresses, which change on
restart. That is fine for one container, not for a stack.

```sh
docker network ls
docker run --rm alpine ping -c1 8.8.8.8   # internet works
```

---

## 02. User-defined networks: DNS by name

```sh
docker network create appnet
docker run -d --name api --network appnet nginx:latest
docker run --rm --network appnet alpine ping -c1 api
```

On a user-defined network, Docker runs an embedded DNS server: containers
resolve **service/container names** automatically.

---

## 03. Ports: publish vs expose

- `EXPOSE 80` (in a Dockerfile) is documentation - it does not publish.
- `-p 8080:80` publishes the port to the host.
- Containers on the same network reach each other on **any** port without
  `-p`.

```sh
# reachable from the host AND other containers on the network
docker run -d --name web --network appnet -p 8080:80 nginx:latest
# reachable only from other containers on appnet
docker run -d --name internal --network appnet nginx:latest
```

---

## 04. Isolate sensitive containers

Put a database on its own network so nothing else can reach it unless you
attach it:

```sh
docker network create dbnet
docker run -d --name db --network dbnet postgres:16
# an attacker container on appnet CANNOT reach db:
docker run --rm --network appnet alpine ping -c1 db
```

---

## 05. Debug connectivity

```sh
docker network inspect appnet     # which containers are attached
docker exec api ping -c1 other    # name resolution
docker exec api wget -qO- http://other:80   # HTTP reachability
```

---

## Hands-on Tasks

#### 01. Create a network and reach a container by name

Create `appnet`, run an nginx container on it named `api`, and ping `api`
from another container on the same network.

#### Scenario:
  ◦ `ping api` succeeds from a second container.
  ◦ The same ping fails from a container on the default bridge.

**Hint:** `docker network create`, then `--network appnet` on both.

<details>
<summary>Solution</summary>

```sh
docker network create appnet
docker run -d --name api --network appnet nginx:latest
docker run --rm --network appnet alpine ping -c1 api
# PING api (172.18.0.2) ... 1 received

# on the default bridge, name resolution does not work:
docker run --rm alpine ping -c1 api
# ping: api: bad address 'api'
docker network rm appnet
docker rm -f api
```

</details>

#### 02. Isolate a database

Run a container on a private network and prove a container on another network
cannot reach it.

#### Scenario:
  ◦ The private container is reachable from its own network.
  ◦ A container on a different network gets no resolution.

**Hint:** two networks, attach the db to one only.

<details>
<summary>Solution</summary>

```sh
docker network create dbnet
docker network create appnet
docker run -d --name db --network dbnet alpine sh -c "while true; do sleep 3600; done"
docker run --rm --network dbnet alpine ping -c1 db      # works
docker run --rm --network appnet alpine ping -c1 db     # bad address
docker network rm dbnet appnet; docker rm -f db
```

</details>

#### 03. Publish a port selectively

Run nginx so it is reachable from the host on a custom port, and confirm an
internal container reaches it without the published port.

#### Scenario:
  ◦ Host `curl` on the published port works.
  ◦ A same-network container reaches it on the container port.

**Hint:** `-p 8080:80` plus `--network`.

<details>
<summary>Solution</summary>

```sh
docker network create appnet
docker run -d --name web --network appnet -p 8080:80 nginx:latest
curl -I http://localhost:8080
docker run --rm --network appnet alpine wget -qO- http://web:80 | head -2
docker rm -f web; docker network rm appnet
```

</details>