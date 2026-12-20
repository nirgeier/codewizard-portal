# JENKINS_HOME and the Jenkins CLI

Two ways to work with Jenkins without clicking: understanding its data
directory, and driving it from the command line.

## Goals

- Inspect `JENKINS_HOME` on the host and inside the container
- See what a job looks like on disk
- Download and authenticate the Jenkins CLI
- Use the CLI to list, build and inspect jobs

## JENKINS_HOME on disk

With the Docker setup from lab 02, the host folder `./jenkins_home` mirrors
`/var/jenkins_home`:

```sh
cd ~/jenkins-labs
ls jenkins_home
```

| Entry | Contents |
| --- | --- |
| `config.xml` | Global configuration (security, tools, clouds, ...) |
| `jobs/` | One folder per job: `config.xml` plus `builds/` and `workspace/` |
| `nodes/` | Agent definitions |
| `plugins/` | Installed plugins (`.jpi`/`.hpi` files) |
| `secrets/` | Master key and other cryptographic material |
| `credentials.xml` | Stored credentials (encrypted with `secrets/`) |
| `users/` | User accounts |
| `logs/` | Controller logs |

!!! warning "Back up secrets with everything else"
    Credentials are encrypted with keys from `secrets/`. A backup of
    `credentials.xml` without `secrets/` is useless; a backup of `secrets/`
    without `credentials.xml` is useless too. Back up the whole home.

Create a job in the UI, then look at its directory:

```sh
ls jenkins_home/jobs/<job-name>/
# config.xml   builds/   workspace/ (if it ran)
ls jenkins_home/jobs/<job-name>/builds/
# 1/  2/ ... each build's log, archived artifacts and build.xml
```

## The Jenkins CLI

Jenkins ships a CLI client (`jenkins-cli.jar`) that talks to the HTTP port.

### Step 01 - Download the client

```sh
curl -sO http://localhost:8080/jnlpJars/jenkins-cli.jar
ls -la jenkins-cli.jar
```

![](/assets/images/jenkins/02-jenkins_cli.png)

The client needs Java 17+ on your machine:

```sh
java -jar jenkins-cli.jar -s http://localhost:8080/ help
```

### Step 02 - Authenticate

The CLI accepts `-auth <user>:<password>`, or an API token instead of the
password (recommended - *Profile -> Security -> API Token*):

```sh
export JENKINS_URL=http://localhost:8080/
export JENKINS_USER=admin
export JENKINS_TOKEN=<your-api-token>

java -jar jenkins-cli.jar -s "$JENKINS_URL" -auth "$JENKINS_USER:$JENKINS_TOKEN" who-am-i
```

### Step 03 - Use it

```sh
# all commands
java -jar jenkins-cli.jar -s "$JENKINS_URL" -auth "$JENKINS_USER:$JENKINS_TOKEN" help

# list jobs and plugins
... list-jobs
... list-plugins

# manage a job from XML
... get-job hello-freestyle > hello.xml
... create-job imported-job < hello.xml

# trigger a build and watch it
... build hello-freestyle -s -v

# read console output
... console hello-freestyle 1

# admin-only: run Groovy inside the controller
... groovy = <<< 'println Jenkins.instance.version'

# reload configuration from disk / safe restart
... reload-configuration
... safe-restart
```

!!! tip "The groovy command is a superpower"
    `groovy =` executes arbitrary Groovy in the controller - list jobs,
    inspect nodes, bulk-edit configuration. It requires Administer permission,
    so guard who gets it.

## Summary

- `JENKINS_HOME` is the whole of Jenkins; jobs are plain directories.
- `jenkins-cli.jar` exposes nearly everything the UI does, scriptable.
- API tokens are the right way to authenticate automation.

## Exercise

1. Use the CLI to list every job, then create a copy of one via `get-job` /
   `create-job`.
2. Run `groovy` to print all node names and their labels.
