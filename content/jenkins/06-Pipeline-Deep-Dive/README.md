# Pipeline Deep Dive

The basics get you a green checkmark. This lab covers the directives that make
pipelines robust: parameters, conditional stages, parallel work, matrices,
timeouts, retries and error handling.

## Goals

- Control where stages run (`agent` variants)
- Parameterize a pipeline and branch on the values (`parameters`, `when`)
- Run work in parallel and as a matrix
- Protect builds with `options`, `timeout`, `retry` and `input`
- Share files between stages with `stash` / `unstash`
- Handle failures with `post` and `script` blocks

## Agents

```groovy
pipeline {
    agent none                    // start with no global agent
    stages {
        stage('On Linux') {
            agent { label 'linux' }
            steps { sh 'uname -a' }
        }
        stage('In a Container') {
            agent {
                docker { image 'node:20-alpine'; reuseNode true }
            }
            steps { sh 'node --version' }
        }
    }
}
```

`agent none` plus per-stage agents is the usual layout once builds land on
different machines: each stage asks for exactly what it needs.

## Parameters

```groovy
parameters {
    string(name: 'TARGET_ENV', defaultValue: 'dev', description: 'Where to deploy')
    booleanParam(name: 'RUN_TESTS', defaultValue: true, description: 'Run the test stage')
    choice(name: 'REGION', choices: ['eu-west-1', 'us-east-1'], description: 'Cloud region')
}
```

Parameters are available as `params.TARGET_ENV` and as `env.TARGET_ENV`.

## Conditional stages with when

```groovy
stage('Tests') {
    when { expression { params.RUN_TESTS } }
    steps { sh 'echo running tests' }
}
stage('Deploy') {
    when { branch 'main' }
    steps { sh "echo deploying to ${params.TARGET_ENV}" }
}
```

Other `when` conditions: `environment name: 'X', value: 'Y'`,
`changeset 'src/**'`, `not { ... }`, `anyOf { ... }`, `allOf { ... }`.
Add `beforeAgent true` to skip an agent allocation when the condition is false.

## Parallel stages

```groovy
stage('Quality') {
    parallel {
        stage('Lint')  { steps { sh 'echo lint' } }
        stage('Unit')  { steps { sh 'echo unit tests' } }
        stage('Audit') { steps { sh 'echo dependency audit' } }
    }
}
```

`failFast true` inside the parallel stage aborts the others when one fails.

## Matrix

A matrix is a compact way to run the same stages for every combination of axes:

```groovy
stage('Compatibility') {
    matrix {
        agent any
        axes {
            axis { name 'JDK'; values '17', '21' }
            axis { name 'OS'; values 'linux', 'windows' }
        }
        excludes {
            exclude {
                axis { name 'JDK'; values '17' }
                axis { name 'OS'; values 'windows' }
            }
        }
        stages {
            stage('Check') {
                steps { echo "JDK ${JDK} on ${OS}" }
            }
        }
    }
}
```

## Options, timeout and retry

```groovy
options {
    timeout(time: 15, unit: 'MINUTES')  // whole pipeline
    timestamps()
    buildDiscarder(logRotator(numToKeepStr: '20', artifactNumToKeepStr: '5'))
    disableConcurrentBuilds()
    skipDefaultCheckout()
    retry(2)                          // retry the whole pipeline
}
```

Step-level control:

```groovy
steps {
    timeout(time: 5, unit: 'MINUTES') {
        retry(3) {
            sh './flaky-test.sh'
        }
    }
}
```

## Manual approval

```groovy
stage('Approve production') {
    when { branch 'main' }
    steps {
        input message: 'Deploy to production?', ok: 'Deploy', submitter: 'admin'
    }
}
```

Combine with `timeout` so the build does not wait forever.

## stash and unstash

Files flow between stages (and agents) through the stash:

```groovy
stage('Build') {
    steps {
        sh 'mkdir -p dist && echo binary > dist/app.bin'
        stash includes: 'dist/**', name: 'dist'
    }
}
stage('Package') {
    steps {
        unstash 'dist'
        sh 'tar czf app.tgz dist'
    }
}
```

## Error handling

```groovy
stage('Deploy') {
    steps {
        script {
            try {
                sh './deploy.sh'
            } catch (err) {
                echo "Deploy failed: ${err}"
                unstable(message: 'Deployment failed, continuing')
            } finally {
                sh './cleanup.sh || true'
            }
        }
    }
}
```

`unstable` keeps the build running but marks it UNSTABLE; `error 'message'`
aborts immediately.

## Summary

- Per-stage agents let one pipeline span machines and containers.
- Parameters + `when` make one Jenkinsfile serve many situations.
- `options`/`timeout`/`retry`/`post` are what separate a demo from a
  production pipeline.

## Exercise

1. Write a pipeline with a `PLATFORM` choice parameter and a stage that only
   runs for `linux`, executed inside a `node:20-alpine` container.
2. Add a matrix over two JDK versions with one excluded combination, and make
   the matrix `failFast`.
