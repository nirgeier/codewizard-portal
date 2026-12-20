# Jenkins Fundamentals

Before touching a container, get the mental model right. Almost every Jenkins
problem - a job stuck in the queue, a pipeline that runs on the wrong machine,
a plugin conflict - is easier to debug once you know how the pieces fit.

## What Jenkins is

Jenkins is a self-contained, extensible automation server. Its core is small;
almost everything you recognize as "Jenkins" is a plugin:

| Piece | What it does |
| --- | --- |
| Core | Job model, scheduling, HTTP UI/API, node management |
| Plugins | SCM, Pipeline, credentials, agents, UI, integrations |
| Pipeline | Groovy DSL (Declarative or Scripted) to describe a build as code |

Common uses: CI (build + test on every commit), CD (deploy), scheduled jobs,
and general automation (nightly tasks, report generation).

## The architecture

```text
                +--------------------------------------+
   browser ---> |             controller               |
   git     ---> |  UI / REST API  |  build queue       |
                |  job config     |  scheduler         |
                +----------------+---------------------+
                                 |  dispatch builds by label
                 +---------------+---------------+
                 v               v               v
           +-----------+   +-----------+   +-----------+
           |  agent 1  |   |  agent 2  |   |  agent 3  |
           | linux     |   | linux     |   | windows   |
           | docker    |   | k8s       |   |           |
           +-----------+   +-----------+   +-----------+
              executors       executors      executors
```

- **Controller** - serves the UI/API, stores configuration, schedules builds
  and manages agents. It can run builds itself (the built-in node), but for
  anything serious keep it free of jobs.
- **Agent (node)** - a machine that actually executes builds. Agents are
  identified by a name and a set of **labels** (for example `linux`, `docker`).
- **Executor** - one slot for running a build on a node. `numExecutors`
  controls how many builds run concurrently there.
- **Build queue** - builds waiting for a free executor that matches their
  label requirements.

!!! tip "Why labels matter"
    Pipelines ask for *capabilities* (`agent { label 'docker' }`), not machine
    names. Add capacity later by registering another agent with the same
    label - no pipeline changes needed.

## The vocabulary

| Term | Meaning |
| --- | --- |
| Job / Project | A configured unit of work (freestyle, pipeline, folder, ...) |
| Build / Run | One execution of a job, numbered (`#1`, `#2`, ...) |
| Workspace | The directory on an agent where a build checks out and runs |
| Artifact | A file archived from a build and kept with it |
| Pipeline | A job whose behavior is defined by Groovy code (a `Jenkinsfile`) |
| Stage | A logical phase of a pipeline (`Build`, `Test`, `Deploy`) |
| Step | One action inside a stage (`sh`, `checkout`, `echo`, ...) |
| Multibranch | A job family that creates one pipeline per branch/PR |
| Credential | A secret stored by Jenkins and injected only when requested |

## JENKINS_HOME

Everything that persists lives in one directory, `JENKINS_HOME`:

```text
$JENKINS_HOME/
+-- config.xml              global configuration
+-- jobs/                   one directory per job (config + builds)
+-- nodes/                  agent definitions
+-- plugins/                installed plugins
+-- secrets/                encryption keys - BACK THIS UP
+-- credentials.xml         encrypted credentials
+-- users/                  user accounts
+-- workspace/              workspaces of the built-in node
+-- logs/                    controller logs
```

In the Docker setup you will use, `JENKINS_HOME` is `/var/jenkins_home` inside
the container and a mounted host folder outside. That single mount is what
makes Jenkins survive container rebuilds - and it is what you back up.

## Job types you will meet

- **Freestyle** - form-driven job: SCM checkout, shell steps, publishers.
- **Pipeline** - code-driven job; the Jenkinsfile lives in the job or in SCM.
- **Multibranch Pipeline** - scans a repository and creates a pipeline per
  branch, tag or pull request.
- **Folder** - a namespace for organizing other jobs (with its own
  permissions and views).
- **Matrix** - a job template expanded across combinations of axes.

## Declarative vs. Scripted pipeline

Two Groovy dialects, both supported:

```groovy
// Declarative - opinionated structure, validated before it runs
pipeline {
    agent any
    stages {
        stage('Hello') {
            steps { echo 'Hello from a Declarative pipeline' }
        }
    }
}
```

```groovy
// Scripted - plain Groovy, maximal flexibility
node {
    stage('Hello') {
        echo 'Hello from a Scripted pipeline'
    }
}
```

The course focuses on **Declarative** because it is easier to read, validate
and share - and falls back to Scripted constructs where needed (shared
library classes, loops, dynamic stages).

## Summary

You now know the cast: controller, agents, executors, the queue, jobs,
workspaces and `JENKINS_HOME`. Next you will run a real controller.

## Exercise

1. Draw the architecture for a team of five developers sharing one Jenkins:
   where would builds run, and which labels would you define?
2. List three things you would back up from `JENKINS_HOME` and one thing you
   would not bother backing up.
