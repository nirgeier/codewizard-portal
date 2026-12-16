# Databases

- Read and write databases from a workflow.
- Use the Postgres/MySQL nodes and SQL queries.
- Parameterize queries safely.
- Move data between a database and an API.

---

## What will we learn?

- The database nodes and their operations
- Running queries with parameters
- Inserting, updating and deleting rows
- Syncing API data into a database

---

## Prerequisites

- Lab 04 completed (HTTP integrations)
- A database (or use the n8n container's Postgres)

---

## 01. Connect a database

Add a **Postgres** (or MySQL) node and configure the connection - host, port,
database, user, password. Store the password in a **credential**.

---

## 02. Run a query

The node runs SQL:

```sql
SELECT id, name FROM orders WHERE status = 'new' LIMIT 10;
```

Each returned row becomes one **item** downstream.

---

## 03. Parameterize

Never paste user input into SQL. Use parameters:

```sql
SELECT * FROM orders WHERE status = $1;
```

and pass the value through the node's options. This prevents SQL injection.

---

## 04. Insert and update

- **Insert** - add rows (map fields to columns).
- **Update** - change rows by a key.
- **Upsert** - insert or update on conflict.

---

## 05. Sync API → database

Fetch from an API, then insert/upsert each item into a table. This is the
most common "move data" pattern.

---

## Hands-on Tasks

#### 01. Read rows

Run a SELECT and confirm each row becomes an item.

#### Scenario:
  ◦ You get one item per row.

**Hint:** Postgres node, a SELECT query.

<details>
<summary>Solution</summary>

```sql
SELECT id, name FROM orders LIMIT 5;
```

Each row is one item downstream.

</details>

#### 02. Insert a row

Insert a row and read it back.

#### Scenario:
  ◦ The row exists after the insert.

**Hint:** an INSERT query or the node's insert operation.

<details>
<summary>Solution</summary>

```sql
INSERT INTO orders (name, status) VALUES ('test', 'new');
```

Then SELECT it back.

</details>

#### 03. Parameterize a query

Use a parameter instead of a literal value.

#### Scenario:
  ◦ The query uses `$1` and a passed value.

**Hint:** query options → parameters.

<details>
<summary>Solution</summary>

```sql
SELECT * FROM orders WHERE status = $1;
```

Pass the status value through the node's query parameters.

</details>