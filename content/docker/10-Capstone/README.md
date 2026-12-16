# Capstone: A Full Containerized Stack

- Combine everything: Dockerfile, volumes, networks, Compose, security.
- Build a three-tier stack: frontend, API and database.
- Prove persistence, isolation and health-gated startup.
- Run the whole thing with one command.

---

## What will we learn?

- How the pieces of the course fit into one stack
- Wiring services with a custom network and health checks
- Verifying persistence and isolation end to end
- A one-command dev experience with Compose

---

## Prerequisites

- Labs 01-09 completed

---

## 01. The stack

```text
frontend (nginx)  ──►  api (python)  ──►  db (postgres)
     │                     │                    │
  appnet                appnet               dbnet (private)
```

- `frontend` and `api` share `appnet`.
- `db` lives on a private `dbnet` that only `api` joins.
- `api` waits for `db` to be healthy before starting.

---

## 02. The compose file

```yaml
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: ${DB_PASSWORD:?set DB_PASSWORD}
    volumes:
      - pgdata:/var/lib/postgresql/data
    networks: [dbnet]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s

  api:
    build: ./api
    environment:
      DB_HOST: db
    depends_on:
      db:
        condition: service_healthy
    networks: [appnet, dbnet]

  frontend:
    build: ./frontend
    ports:
      - "8080:80"
    depends_on:
      api:
        condition: service_started
    networks: [appnet]

networks:
  appnet:
  dbnet:

volumes:
  pgdata:
```

---

## 03. Verify the stack

```sh
DB_PASSWORD=secret docker compose up -d --build
docker compose ps                      # all healthy/running
curl -I http://localhost:8080          # frontend up
docker compose exec db psql -U postgres -c "\dt"   # db reachable from api only
DB_PASSWORD=secret docker compose down -v
```

Checks that matter:
- **Persistence**: data survives `down` + `up` (volume).
- **Isolation**: a container on `appnet` cannot reach `db`.
- **Order**: `api` starts only after `db` is healthy.

---

## Hands-on Tasks

#### 01. Stand up the full stack

Build and start the three-service stack with one command and verify every
service is up.

#### Scenario:
  ◦ `docker compose ps` shows db healthy, api and frontend running.
  ◦ The frontend responds on port 8080.

**Hint:** `DB_PASSWORD=... docker compose up -d --build`.

<details>
<summary>Solution</summary>

```sh
DB_PASSWORD=secret docker compose up -d --build
docker compose ps
curl -I http://localhost:8080
```

</details>

#### 02. Prove persistence

Write data through the API, tear the stack down (keeping volumes), bring it
back and read the data again.

#### Scenario:
  ◦ Data written before `down` is present after `up`.

**Hint:** the `pgdata` volume survives `down` without `-v`.

<details>
<summary>Solution</summary>

```sh
docker compose exec db psql -U postgres -c "insert into notes values ('kept');"
DB_PASSWORD=secret docker compose down        # no -v: volume kept
DB_PASSWORD=secret docker compose up -d
docker compose exec db psql -U postgres -c "select * from notes;"
```

</details>

#### 03. Prove isolation

Show that a container on `appnet` cannot resolve or reach `db`, while `api`
can.

#### Scenario:
  ◦ `api` reaches `db`.
  ◦ An `appnet`-only container cannot.

**Hint:** run a debug container on `appnet` and try to reach `db`.

<details>
<summary>Solution</summary>

```sh
docker compose exec api sh -c "pg_isready -h db"     # accepts connections
docker run --rm --network <project>_appnet alpine ping -c1 db
# bad address 'db' - db is on dbnet only
```

</details>

#### 04. Tear everything down cleanly

Stop the stack and remove containers, networks and volumes.

#### Scenario:
  ◦ `docker compose ps` is empty.
  ◦ `docker volume ls` no longer shows `pgdata`.

**Hint:** `docker compose down -v`.

<details>
<summary>Solution</summary>

```sh
DB_PASSWORD=secret docker compose down -v
docker compose ps        # nothing
docker volume ls | grep pgdata   # no output
```

</details>