# Security and Hardening

Jenkins runs code from your repositories, has credentials, and often sits in a network you trust too much. This lab goes through the settings that matter.

## Goals

- Configure a security realm and authorization strategy deliberately
- Understand sandbox vs. script approval
- Harden the controller/agent boundary
- Protect the UI with HTTPS
- Keep plugins and credentials under control

## Security realm (who can log in)

*Manage Jenkins -> Security -> Security Realm*:

| Realm | When |
| --- | --- |
| Jenkins' own user database | Small, self-contained setups |
| LDAP | Corporate directory |
| GitHub / GitLab OAuth | Teams already living in those platforms |
| Unix user/group database | Rarely - couples Jenkins to the host |

Create users under *Manage Jenkins -> Users*:

![](/assets/images/jenkins/03-jenkins_users.png)

## Authorization (what they can do)

*Authorization* options:

- **Matrix-based security** - per-user/group permission grid (fine-grained,
  the sane default)
- **Role-based** (role-strategy plugin) - roles, then users in roles
- **Logged-in users can do anything** - never outside a trusted lab
- **Anyone can do anything** - never

Minimum useful matrix for a team:

```text
authenticated: Overall/Read, Job/Read, Job/Build, Job/Cancel
admins:        Overall/Administer
```

!!! warning "Anonymous read"
    Many installations leave *Overall/Read* to `anonymous` for convenience.
    That exposes job names, console logs, credentials IDs and parameters to
    the whole network - avoid it outside labs.

## The script sandbox

Pipeline scripts run in a sandbox that blocks most JVM APIs. When a
Jenkinsfile uses something unapproved, the build fails with
`Scripts not permitted to use method ...` and the request appears under
*Manage Jenkins -> In-process Script Approval*.

- A Jenkinsfile from SCM is sandboxed - good: contributors cannot reach
  Jenkins internals.
- Global shared libraries and *pipeline script* jobs (typed into the UI) are
  **trusted** - not sandboxed. Whoever can edit them gets code execution on
  the controller.
- Approving a script signature is a security decision: read what you approve.

## Controller and agents

- *Manage Jenkins -> Nodes* -> Built-In Node: set **executors to 0** and run
  builds on agents.
- Configure *Agent -> Controller Security* for agents (Jenkins restricts
  what agents may do on the controller; keep the defaults strict).
- Agents should be disposable and isolated (containers/VMs), never holding
  the whole credential store.
- Do not mount the Docker socket into the controller if you can avoid it -
  it is root on the host (see lab 07).

## HTTPS

Put Jenkins behind a reverse proxy (nginx, Traefik, Caddy) or terminate TLS in
the container orchestration. A minimal nginx snippet:

```nginx
server {
    listen 443 ssl;
    server_name jenkins.example.com;
    ssl_certificate     /etc/ssl/jenkins.crt;
    ssl_certificate_key /etc/ssl/jenkins.key;
    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Then set the Jenkins URL to the https address and enable
*Manage Jenkins -> Security -> "Prevent Cross Site Request Forgery exploits"*
(CSRF) - it is on by default.

## Credentials and plugins

- Prefer API tokens over passwords for automation; they can be revoked.
- Limit credential scope (*System* credentials are invisible to jobs).
- Use folder-scoped credentials for teams sharing a Jenkins.
- Update plugins regularly and remove unused ones: *Manage Jenkins ->
  Plugins -> Updates/Installed*. Every plugin is attack surface.
- Watch the security advisories at https://www.jenkins.io/security/advisories/
  and check *Manage Jenkins -> Security* for warnings.

## Hardening checklist

| Item | Setting |
| --- | --- |
| Authentication | Real realm, no anonymous admin |
| Authorization | Matrix/roles, least privilege |
| Controller executors | 0 |
| Agents | Isolated, minimal credentials |
| Sandbox | Enforced for SCM pipelines |
| Shared libraries | Protected branches + review |
| HTTPS | Reverse proxy with a valid cert |
| Backups | Regular, tested restore |
| Plugins | Updated, minimal set |
| Credentials | Scoped, token-based, no secrets in jobs |

## Summary

- Realm decides *who*, authorization decides *what*, sandbox decides *which code*.
- The controller is a vault: keep builds off it and expose it as little as possible.
- Shared libraries bypass the sandbox - review them like production code.

## Exercise

1. Create a read-only user and verify they can view a build but not configure the job.
2. Try to use an unapproved method in a sandboxed pipeline, then explain why approving it would be risky.
