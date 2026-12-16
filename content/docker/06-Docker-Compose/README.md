# Docker Compose

- Define a multi-service stack in a single `docker-compose.yml`.
- Use `services`, `volumes`, `networks`, `depends_on` and `environment`.
- Bring the stack up, inspect it, and tear it down.
- Use `profiles` and `restart` policies for real workflows.

---

## What will we learn?

- How Compose replaces a wall of `docker run` flags
- Service-to-service networking and DNS for free
- `depends_on` and health checks for startup order
- The daily Compose commands: `up`, `logs`, `ps`, `down`

---

## Prerequisites

- Labs 01-05 completed (containers, volumes, networks)
- Docker Compose (included in Docker Desktop / the compose plugin)

---

## 01. Your first compose file

```yaml
services:
  web:
    image: nginx:latest
    ports:
      - "8080:80"
  api:
    image: hashicorp/http-echo
    args: ["-text", "hello from api"]
    ports:
      - "5678:5678"
```

```sh
docker compose up -d
docker compose ps
curl http://localhost:8080
docker compose down
```

Compose creates one network for the file automatically - services reach each
other **by service name** (`http://api:5678`).

---

## 02. Volumes and environment

```yaml
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: secret
    volumes:
      - pgdata:/var/lib/postgresql/data

volumes:
  pgdata:
```

Named volumes declared at the bottom survive `docker compose down` (add
`-v` to remove them).

---

## 03. depends_on and health

```yaml
services:
  db:
    image: postgres:16
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
  web:
    image: myapp
    depends_on:
      db:
        condition: service_healthy
```

`depends_on` alone only orders startup; `condition: service_healthy` waits
until the dependency actually passes its health check.

---

## 04. Build from a Dockerfile

```yaml
services:
  app:
    build: .
    ports:
      - "3000:3000"
```

`docker compose up --build` rebuilds the image from the local Dockerfile.

---

## 05. Daily commands

```sh
docker compose up -d          # start everything detached
docker compose logs -f web    # follow one service's logs
docker compose ps             # service status
docker compose exec db bash   # shell into a service
docker compose down           # stop + remove containers/network
docker compose down -v        # ... and volumes
```

---

## Hands-on Tasks

#### 01. Bring up a two-service stack

Write a compose file with nginx and an http-echo service, start it, and curl
both.

#### Scenario:
  ◦ Both services respond on their published ports.
  ◦ `docker compose ps` shows both running.

**Hint:** two entries under `services`, each with `ports`.

<details>
<summary>Solution</summary>

```yaml
services:
  web:
    image: nginx:latest
    ports: ["8080:80"]
  api:
    image: hashicorp/http-echo
    args: ["-text", "hello from api"]
    ports: ["5678:5678"]
```

```sh
docker compose up -d
curl -I http://localhost:8080
curl http://localhost:5678
docker compose down
```

</details>

#### 02. Persist a database with a volume

Add a postgres service with a named volume and prove the data survives
`down` + `up`.

#### Scenario:
  ◦ Data written before `down` is still there after `up`.

**Hint:** declare the volume at the bottom and mount it into postgres.

<details>
<summary>Solution</summary>

```yaml
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: secret
    volumes:
      - pgdata:/var/lib/postgresql/data
volumes:
  pgdata:
```

```sh
docker compose up -d db
docker compose exec db psql -U postgres -c "create table t(x int); insert into t values (1);"
docker compose down
docker compose up -d db
docker compose exec db psql -U postgres -c "select * from t;"   # 1 row
docker compose down -v
```

</details>

#### 03. Wait for a healthy dependency

Use `depends_on` with `condition: service_healthy` so the app starts only
after the database is ready.

#### Scenario:
  ◦ The app container starts after postgres reports healthy.
  ◦ `docker compose ps` shows the health status.

**Hint:** add a `healthcheck` to db and `condition: service_healthy` to the
app's `depends_on`.

<details>
<summary>Solution</summary>

```yaml
services:
  db:
    image: postgres:16
    environment: { POSTGRES_PASSWORD: secret }
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
  app:
    image: alpine
    depends_on:
      db:
        condition: service_healthy
    command: sh -c "echo db is ready; sleep 3600"
```

```sh
docker compose up -d
docker compose ps        # db: healthy, app started after
docker compose down
```

</details>