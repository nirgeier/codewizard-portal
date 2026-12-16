# HTTP Integrations

- Call any REST API with the HTTP Request node.
- Set methods, headers, query params and bodies.
- Handle authentication and pagination.
- Parse and forward responses.

---

## What will we learn?

- The HTTP Request node's options
- Auth: header, query, basic, pre-defined credentials
- Pagination and looping over pages
- Reading status codes and errors

---

## Prerequisites

- Lab 03 completed (data and expressions)

---

## 01. The HTTP Request node

Point it at any API:

- **Method** - GET, POST, PUT, DELETE...
- **URL** - with `{{ }}` expressions for dynamic parts
- **Authentication** - None / Basic / Header Auth / pre-defined credentials
- **Send Query Parameters** / **Send Body** - as needed

---

## 02. A GET with auth

```text
GET https://api.example.com/orders
Authorization: Bearer {{ $json.token }}
```

Store the token in a **credential**, not in the workflow, so it is not visible
in the canvas or exports.

---

## 03. Pagination

Loop until a page is empty:

```text
1. HTTP Request: ?page={{ $page }}
2. IF: has more items?
3. Loop back (or use the node's pagination option)
```

Many APIs return `next`/`has_more`; branch on it.

---

## 04. Status codes and errors

- 2xx - success; read the body.
- 4xx - your request (bad auth, missing field).
- 5xx - their problem; retry with backoff.

n8n can "continue on fail" so a 4xx does not kill the workflow.

---

## 05. Parse the response

The response body is available as `$json`. Use a Set/Code node to extract the
fields you actually need before passing them on.

---

## Hands-on Tasks

#### 01. Call a public API

Make a GET request to a public API and read a field from the response.

#### Scenario:
  ◦ The node returns 200 and parsed JSON.

**Hint:** HTTP Request node, GET, then read `$json`.

<details>
<summary>Solution</summary>

```text
GET https://jsonplaceholder.typicode.com/todos/1
```

Read `$json.title` in a downstream node.

</details>

#### 02. POST with a body

Send a JSON body and inspect the response.

#### Scenario:
  ◦ The request includes your body.
  ◦ You can read the created resource.

**Hint:** method POST, Body = JSON, fill the fields.

<details>
<summary>Solution</summary>

```text
POST https://jsonplaceholder.typicode.com/posts
Body (JSON): { "title": "foo", "body": "bar", "userId": 1 }
```

The response echoes the created post with an `id`.

</details>

#### 03. Handle a 404

Call a missing resource and confirm the workflow does not crash.

#### Scenario:
  ◦ The 404 is handled, not fatal.

**Hint:** "continue on fail" or an IF on the status code.

<details>
<summary>Solution</summary>

```text
GET https://jsonplaceholder.typicode.com/todos/999999
```

Enable **continue on fail** (or check `$json`/status) so the run continues.

</details>