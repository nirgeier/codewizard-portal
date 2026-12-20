# Lab 10: Custom Domains

## Overview

`*.vercel.app` is fine for a demo; production needs your own domain. Vercel manages domain assignment and TLS certificates - you mostly manage DNS.

## Learning Objectives

- Add a custom domain to a project from the CLI and the dashboard
- Configure DNS records for apex and `www`
- Attach a domain to a non-production deployment
- Verify TLS and redirects

## Prerequisites

- Completed [Lab 09: Routing, Redirects and Headers](../09-Routing-Redirects-Headers/README.md)
- A domain you control (any registrar)

---

## Lab Instructions

### Step 1: Add the domain

```sh
vercel domains add example.com vercel-lab-app
vercel domains verify example.com --project vercel-lab-app
```

Or in the dashboard: **Project -> Settings -> Domains -> Add**.

### Step 2: Apply the DNS records

Vercel recommends records for your registrar. Typically:

- Apex (`example.com`): an `A` record to Vercel's edge IP
- `www`: a `CNAME` to Vercel's DNS target

Apply exactly the records Vercel shows - the values can change, so copy them from the dashboard at the moment you set them up.

Alternative: delegate the whole zone to Vercel by pointing your registrar's nameservers at Vercel's - then Vercel manages the records for you.

Then:

```sh
vercel domains verify example.com --project vercel-lab-app
```

### Step 3: Redirect www to apex (or the other way)

Pick one canonical host and redirect the other in `vercel.json`:

```json
{
  "redirects": [
    { "source": "/:path*", "has": [{ "type": "host", "value": "www.example.com" }],
      "destination": "https://example.com/:path*", "permanent": true }
  ]
}
```

### Step 4: Preview domains per branch

In **Settings -> Domains** you can attach a domain (or subdomain) to a Git branch - for example `staging.example.com` to the `develop` branch. Every deployment of that branch is served there.

### Step 5: Verify TLS

```sh
curl -I https://example.com
curl -I http://example.com
```

The HTTPS request should return 200 with a valid certificate (issued automatically once DNS verifies), and HTTP should redirect to HTTPS.

## Verification

- `vercel domains verify` reports the domain as verified
- `curl -I https://example.com` returns 200 with a Vercel-served response
- The certificate is valid in the browser
- The non-canonical host redirects

## Troubleshooting

- **Domain not verified**: DNS has not propagated - check with `dig example.com` / `dig www.example.com CNAME`.
- **Certificate pending**: wait for DNS to settle, then verify again.
- **Domain assigned to the wrong project**: `vercel domains add` again for the right project, or reassign in the dashboard.
- **Apex not resolving**: some registrars do not allow apex CNAMEs - use the A record Vercel suggests or move DNS to Vercel.

## What's Next

Lab 11 adds state: storage and integrations.
