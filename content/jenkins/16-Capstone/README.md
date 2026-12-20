# Capstone: A CI/CD Pipeline Powered by Your Library

Bring the whole course together: one thin Jenkinsfile, one shared library that does the work, a real build lifecycle from checkout to deployment approval.

## Goals

- Design a library API teams can actually use
- Write `ciPipeline`, `buildApp`, `dockerImage` and `notify` steps
- Run a complete pipeline with tests, artifacts, a Docker image and a gated deployment
- Validate the result end to end

## The application

A tiny shell application in a Git repository:

```text
app/
+-- app.sh               # prints a greeting, version from VERSION
+-- VERSION
+-- tests/test_app.sh    # writes reports/junit.xml
```

`app.sh`:

```sh
#!/bin/bash
echo "Hello from demo app $(cat VERSION)"
```

`tests/test_app.sh`:

```sh
#!/bin/bash
mkdir -p reports
if bash app.sh | grep -q "Hello from demo app"; then
  echo '<testsuite tests="1" failures="0"><testcase name="greeting"/></testsuite>' > reports/junit.xml
else
  echo '<testsuite tests="1" failures="1"><testcase name="greeting"><failure/></testcase></testsuite>' > reports/junit.xml
  exit 1
fi
```

`Dockerfile`:

```dockerfile
FROM alpine:3.20
COPY app.sh /app.sh
RUN chmod +x /app.sh
ENTRYPOINT ["/app.sh"]
```

## The library

Extend the `jenkins-shared-library` repository from labs 11-13:

```text
vars/
  ciPipeline.groovy      # the whole pipeline as one step
  buildApp.groovy
  dockerImage.groovy
  notify.groovy
src/org/example/
  Version.groovy
resources/org/example/
  pipeline.json
```

`src/org/example/Version.groovy`:

```groovy
package org.example

class Version implements Serializable {
    static String fromFile(def steps, String path = 'VERSION') {
        return steps.readFile(path).trim()
    }
}
```

`vars/buildApp.groovy`:

```groovy
import org.example.Version

def call(Map args = [:]) {
    String version = Version.fromFile(this)
    sh "chmod +x app.sh && mkdir -p dist"
    sh "cp app.sh dist/ && echo ${version} > dist/VERSION"
    archiveArtifacts artifacts: 'dist/**', fingerprint: true
    return version
}
```

`vars/dockerImage.groovy`:

```groovy
def call(Map args = [:]) {
    String tag = args.tag ?: "${env.JOB_NAME}-${env.BUILD_NUMBER}".toLowerCase().replaceAll(/[^a-z0-9-]/, '-')
    withCredentials([usernamePassword(credentialsId: 'dockerhub-login',
                                     usernameVariable: 'REG_USER',
                                     passwordVariable: 'REG_PASS')]) {
        sh 'echo "$REG_PASS" | docker login -u "$REG_USER" --password-stdin'
        sh "docker build -t demo-app:${tag} ."
        sh "docker push demo-app:${tag}"     // requires a registry that accepts the name
    }
    return tag
}
```

`vars/notify.groovy`:

```groovy
def call(String status) {
    echo "[notify] ${env.JOB_NAME} #${env.BUILD_NUMBER}: ${status} (${env.BUILD_URL})"
    // slackSend / mail here in a real setup
}
```

`vars/ciPipeline.groovy` - the step teams call:

```groovy
def call(Map args = [:]) {
    pipeline {
        agent any
        options {
            timeout(time: 30, unit: 'MINUTES')
            buildDiscarder(logRotator(numToKeepStr: '20', artifactNumToKeepStr: '5'))
            timestamps()
        }
        parameters {
            choice(name: 'TARGET_ENV', choices: ['dev', 'staging', 'prod'], description: 'Deploy target')
            booleanParam(name: 'PUSH_IMAGE', defaultValue: false, description: 'Build and push the Docker image')
        }
        environment {
            APP_VERSION = '0.0.0'
        }
        stages {
            stage('Build') {
                steps {
                    script {
                        env.APP_VERSION = buildApp()
                    }
                }
            }
            stage('Test') {
                steps { sh 'bash tests/test_app.sh' }
                post {
                    always { junit 'reports/junit.xml' }
                }
            }
            stage('Docker') {
                when { expression { params.PUSH_IMAGE } }
                steps {
                    script { env.IMAGE_TAG = dockerImage tag: "${env.APP_VERSION}" }
                }
            }
            stage('Approve') {
                when { expression { params.TARGET_ENV == 'prod' } }
                steps {
                    timeout(time: 10, unit: 'MINUTES') {
                        input message: 'Deploy to production?', ok: 'Deploy'
                    }
                }
            }
            stage('Deploy') {
                steps {
                    sh "echo deploying ${env.APP_VERSION} to ${params.TARGET_ENV}"
                    // e.g. kubectl set image ... or docker run -d demo-app:${env.IMAGE_TAG}
                }
            }
        }
        post {
            success { notify 'SUCCESS' }
            failure { notify 'FAILURE' }
            always  { archiveArtifacts artifacts: 'reports/**', allowEmptyArchive: true }
        }
    }
}
```

## The Jenkinsfile

The application repository keeps only this:

```groovy
@Library('my-shared-library@v1.0.0') _

ciPipeline()
```

That is the goal of a shared library: every team's Jenkinsfile is a one-liner (plus parameters), and improvements to the library reach every pipeline through a version tag.

## Step 01 - Assemble and run

1. Push the library changes, tag `v1.0.0`.
2. Push the app repository with the Jenkinsfile.
3. Create a pipeline job (or a multibranch pipeline) pointing at the app repo.
4. Build with `TARGET_ENV=dev` and `PUSH_IMAGE=false`, then try `prod` to see the approval gate.

## Acceptance checklist

- [ ] The Jenkinsfile is a single library call
- [ ] Tests publish a JUnit report; a failing test marks the build
- [ ] Artifacts (dist + reports) are archived and fingerprinted
- [ ] The Docker stage only runs when requested
- [ ] `prod` waits for approval; `dev` deploys immediately
- [ ] Notifications fire for success and failure
- [ ] The library is pinned to a tag

## Exercise

1. Add a `rollback` stage that re-runs the previous image tag when the deploy fails.
2. Move the pipeline JSON configuration from `resources/` into the parameters and compare maintainability.
