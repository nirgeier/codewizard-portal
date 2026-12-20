# Pipeline Basics

A pipeline is a job whose behavior is code: a `Jenkinsfile` committed next to
your source. This lab writes your first Declarative pipeline and makes it part
of the repository.

## Goals

- Understand the Declarative pipeline skeleton
- Create a pipeline job from a Jenkinsfile in the UI and from SCM
- Use stages, steps and the post section
- Inspect runs, replay a Jenkinsfile and read the stage view

## The Jenkinsfile

```groovy
pipeline {
    agent any

    environment {
        GREETING = 'Hello from the Jenkinsfile'
    }

    stages {
        stage('Prepare') {
            steps {
                sh 'mkdir -p out'
                sh 'echo "prepared at $(date)" > out/prepare.txt'
            }
        }
        stage('Build') {
            steps {
                echo env.GREETING
                sh 'echo "build-$BUILD_NUMBER" > out/build.txt'
            }
        }
        stage('Test') {
            steps {
                sh 'test -f out/build.txt'
            }
        }
    }

    post {
        always {
            archiveArtifacts artifacts: 'out/**', fingerprint: true
        }
        success {
            echo 'Pipeline finished successfully'
        }
        failure {
            echo 'Pipeline failed - check the console output'
        }
    }
}
```

What each block means:

| Block | Purpose |
| --- | --- |
| `agent` | Where the whole pipeline (or one stage) runs |
| `environment` | Variables for the build, as `env.NAME` or `$NAME` |
| `stages` | Ordered list of named phases |
| `stage` | A phase with one or more steps |
| `steps` | The actual actions (`sh`, `echo`, `checkout`, ...) |
| `post` | Conditions reacting to the final result |

## Step 01 - Pipeline job from the UI

*New Item -> Pipeline*, name it `hello-pipeline`, and paste the Jenkinsfile
into the script area. Save and build.

The build page gets a **stage view** and the sidebar shows *Pipeline Steps*,
*Console Output* and a **Replay** action:

```text
Prepare | Build | Test
   ok   |  ok   |  ok
```

## Step 02 - Pipeline from SCM

The real value is versioning the Jenkinsfile with the code:

1. Commit the Jenkinsfile as `Jenkinsfile` at the root of a Git repository.
2. Create a pipeline job and set *Definition: Pipeline script from SCM*,
   choose Git, the repository URL, a credential if needed, and the branch.
3. Keep *Script Path* as `Jenkinsfile`.

Every build now checks out the repo and runs whatever the Jenkinsfile says
for that commit - the build is reproducible from source control.

!!! tip "Replay for quick experiments"
    *Replay* re-runs a build with an editable copy of the Jenkinsfile without
    committing anything. The result is saved with the build so you can see
    what was actually run.

## Step 03 - Break it on purpose

Change the test stage to a failing command and build:

```groovy
stage('Test') {
    steps {
        sh 'exit 1'
    }
}
```

Observe: the build is marked **FAILED**, the `failure` post block runs, the
`always` block still archives artifacts, and later stages are skipped.

## Scripted alternative

Declarative is the default, but every pipeline can drop into plain Groovy:

```groovy
node {
    stage('Build') {
        sh 'echo scripted'
    }
}
```

Inside a Declarative pipeline the `script { ... }` block gives you the same
freedom for a few lines.

## Summary

- A Jenkinsfile is versioned code describing stages, steps and reactions.
- `post` blocks clean up and report regardless of the result.
- Replay accelerates experimenting without touching the repository.

## Exercise

1. Add a `Deploy` stage that only echoes the target environment.
2. Archive the console log as an artifact (`currentBuild.rawBuild` is not
   available in the sandbox - use `sh '...'` output redirection instead).
