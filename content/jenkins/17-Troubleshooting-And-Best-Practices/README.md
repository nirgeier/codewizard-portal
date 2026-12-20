# Troubleshooting and Best Practices

The last lab is a field guide: where to look when Jenkins misbehaves, the errors you will meet again and again, and the habits that keep an installation healthy.

## Where to look

| What | Where |
| --- | --- |
| Build failure | Build page -> *Console Output* |
| Pipeline structure | Build page -> *Pipeline Steps* / *Stage View* |
| Controller log | *Manage Jenkins -> System Log*, `$JENKINS_HOME/logs/`, `docker logs jenkins` |
| Configuration errors | *Manage Jenkins -> Configuration as Code* (validation) |
| Agent problems | Node page -> agent log |
| Plugin issues | *Manage Jenkins -> Plugins*, update center |

## Common problems

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Build stuck in *Build Queue* ("waiting for next available executor") | Requested label does not exist, no free executor, agent offline | Check label spelling, executor count, node status |
| `No such DSL method 'xxx' found` | Plugin providing the step is not installed | Install the plugin (or fix the typo) |
| `Scripts not permitted to use ...` | Groovy sandbox rejection | Prefer a supported step; approve signatures consciously |
| `java.io.NotSerializableException` | CPS cannot persist an object across steps | Mark fields `transient`, implement `Serializable`, use `@NonCPS` |
| Pipeline syntax error before running | Declarative validation | Use *Pipeline Syntax -> Declarative Directive Generator*; validate via the API (below) |
| Agent offline after restart | Java missing/updated, disk full, SSH key changed | Agent log, `df -h`, re-check launch method |
| OutOfMemoryError / UI freezing | Controller running builds or too small heap | Executors 0, raise `JAVA_OPTS` (`-Xmx`), move builds to agents |
| Workspace permission denied | Container user vs. mounted volume owner | Match UID/GID or `user: root` in labs |
| Credentials not found | Wrong scope/folder | Check credential scope and job folder |
| Disk full | Builds, artifacts, Docker layers | `buildDiscarder`, prune Docker, clean workspaces |
| Plugin broke after upgrade | Version incompatible with Jenkins core | *Manage Jenkins -> Plugins*, read the compatibility warning, roll back |

Validate a Jenkinsfile without running it (the endpoint of the Declarative pipeline plugin):

```sh
curl -s -X POST -F "jenkinsfile=<$JENKINSFILE" \
  http://localhost:8080/pipeline-model-converter/validate
```

!!! tip "Replay and the Snippet Generator"
    *Replay* edits the Jenkinsfile of the last build without a commit. *Manage Jenkins
    -> Pipeline Syntax* generates correct Groovy for any step - paste the snippet instead
    of guessing the syntax. Both are faster than the edit-commit-push loop.

## Best practices

**Pipelines**

- Keep the `Jenkinsfile` in the repository - the pipeline changes with the code.
- Prefer Declarative; use `script` blocks narrowly.
- One pipeline one purpose; extract reusable logic to a shared library.
- Pin library versions, test library changes, keep the public API small.
- Fail fast: cheap checks first; set `timeout` and `retry` deliberately.
- Always set a `buildDiscarder`.

**Infrastructure**

- Controller does no builds; agents do.
- Configuration in code (JCasC), plugins pinned, image versioned.
- Back up `JENKINS_HOME` on a schedule - and test a restore.
- Prefer disposable agents (containers/VMs) over pets.
- Upgrade Jenkins and plugins regularly, in a test instance first.

**Security**

- Real authentication, least-privilege authorization, sandbox on.
- Review shared libraries like production code.
- Tokens over passwords, scoped credentials, no secrets in Jenkinsfiles.
- HTTPS always; the Docker socket only where you must.

**Scale**

- Folders per team with folder-scoped credentials and libraries.
- Multibranch pipelines for many repositories.
- Monitor queue length, executor utilization, disk and agent health.

## Summary

- The console output, pipeline steps view and system log answer most questions.
- Most "Jenkins is broken" is a label/executor/plugin/disk problem.
- The practices above are what turn a lab instance into something you can run for years.

## Exercise

1. Break the pipeline on purpose: request a label that does not exist, omit a closing brace, and reference an unknown credential. Record the exact error for each and fix them.
2. Write the "runbook" you would give a new team member: 5 steps to diagnose a failed build.
