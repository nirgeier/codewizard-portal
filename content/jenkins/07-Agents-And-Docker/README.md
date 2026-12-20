# Agents and Docker

A controller schedules builds; agents do the work. In this lab you add a second
machine as an agent and let stages run inside Docker containers.

## Goals

- Add an SSH agent and see how labels route builds
- Control executors and concurrency
- Run stages inside Docker containers (`docker` agent, `dockerfile` agent)
- Understand the trade-offs of docker-in-docker vs. the host socket

## Agents vs. the built-in node

By default builds run on the built-in node (executors = your `numExecutors`).
That is fine for a lab, bad for production: builds compete with the UI for
memory and CPU, and one malicious Jenkinsfile can read the controller state.

*Manage Jenkins -> Nodes and Clouds -> Built-In Node -> Configure* lets you
set the number of executors to 0 - the controller then only schedules.

## Step 01 - Start an SSH agent

The `jenkins/ssh-agent` image is a small agent with an sshd ready to accept a
public key:

```sh
ssh-keygen -t ed25519 -f ~/.ssh/jenkins_agent -N ''   # skip if you have a key
docker run -d --name agent1 -p 2222:22 \
  -e JENKINS_AGENT_SSH_PUBKEY="$(cat ~/.ssh/jenkins_agent.pub)" \
  jenkins/ssh-agent
```

Register it: *Manage Jenkins -> Nodes -> New Node*:

| Field | Value |
| --- | --- |
| Name | `agent1` |
| Type | Permanent Agent |
| Number of executors | 2 |
| Remote root directory | `/home/jenkins/agent` |
| Labels | `linux docker` |
| Launch method | Launch agents via SSH |
| Host | `localhost` (or the container IP), port `2222` |
| Credentials | SSH username `jenkins` + the private key `jenkins_agent` |
| Host Key Verification Strategy | Non verifying (labs only) |

The node page shows the agent's logs until it reports "Agent successfully
connected". Both the executor count and the labels are visible there.

## Step 02 - Route builds by label

```groovy
pipeline {
    agent { label 'linux' }         // runs on agent1
    stages {
        stage('Where am I?') {
            steps {
                sh 'hostname; whoami; docker version || true'
            }
        }
    }
}
```

Watch the build queue: a build waits until a node with the requested label has
a free executor. Try `label 'nonexistent'` to see it wait forever (add a
`timeout` to abort).

!!! tip "Executors"
    Two executors on an agent = two builds at once. More is not always better:
    builds share CPU, memory and the Docker daemon.

## Step 03 - Docker agents

If the `Docker Pipeline` plugin is installed, a stage can run inside any image:

```groovy
stage('Node build') {
    agent {
        docker {
            image 'node:20-alpine'
            reuseNode true         // reuse the agent workspace
        }
    }
    steps {
        sh 'node --version && npm --version'
    }
}
```

And with a `Dockerfile` committed next to the Jenkinsfile:

```groovy
stage('Custom image') {
    agent {
        dockerfile {
            filename 'ci/Dockerfile'
            additionalBuildArgs '--build-arg VERSION=1.0'
        }
    }
    steps { sh 'make check' }
}
```

Each docker stage starts a container, mounts the workspace and runs the steps
inside it - reproducible tools without polluting the agent.

!!! warning "Docker socket caveat"
    The compose setup mounts the host's `/var/run/docker.sock` into Jenkins.
    Anyone who can run a pipeline can then start a privileged container and
    take over the host. That is why real installations run agents on dedicated
    machines and keep the controller sealed.

## Step 04 - Inbound agents (alternative)

Instead of SSH, an agent can connect *to* the controller (inbound/JNLP) - useful
behind firewalls. In *Nodes -> New Node* choose *Launch method: Launch agent by
connecting it to the controller*, copy the `secret` and start the agent with
`jenkins-agent.jnlp`/`agent.jar`:

```sh
docker run -d --name agent2 jenkins/inbound-agent \
  -url http://<controller>:8080 <secret> agent2
```

## Summary

- Agents are labeled capacity; pipelines request capability, not machines.
- Executors bound concurrency; the controller should run zero builds.
- Docker agents give reproducible build environments per stage.

## Exercise

1. Add a second executor limit: set `agent1` to one executor and start two
   concurrent builds - observe the queue.
2. Run the same pipeline once on `agent1` and once inside `node:20-alpine`,
   comparing `node --version`.
