# Shared Library Classes and Resources

`vars/` handles simple steps. As soon as you need state, structure or
non-trivial logic, write Groovy classes in `src/` - and load configuration
files from `resources/`.

## Goals

- Write a class in `src/` and use it from a `vars/` step
- Give classes access to pipeline steps
- Load static resources with `libraryResource`
- Recognize the CPS/serialization pitfalls

## Step 01 - A utility class

`src/org/example/Utils.groovy`:

```groovy
package org.example

class Utils implements Serializable {
    static String timestamp() {
        return new Date().format('yyyyMMdd-HHmmss', TimeZone.getTimeZone('UTC'))
    }

    static String slugify(String text) {
        return text.toLowerCase().replaceAll(/[^a-z0-9]+/, '-')
    }
}
```

Use it from a pipeline (classes in `src/` are importable after `@Library`):

```groovy
@Library('my-shared-library') _

import org.example.Utils

pipeline {
    agent any
    stages {
        stage('Utils') {
            steps {
                echo "tag: ${Utils.timestamp()}"
                echo "slug: ${Utils.slugify('Hello Jenkins World')}"
            }
        }
    }
}
```

## Step 02 - Classes that call steps

A class in `src/` has no implicit `sh`/`echo`. Pass the pipeline context in -
in a `vars/` step, `this` *is* the pipeline:

`src/org/example/DockerBuild.groovy`:

```groovy
package org.example

class DockerBuild implements Serializable {
    def steps
    String image

    DockerBuild(steps, String image) {
        this.steps = steps
        this.image = image
    }

    void build() {
        steps.sh "docker build -t ${image} ."
    }

    void push() {
        steps.sh "docker push ${image}"
    }
}
```

Wrap it in a global step `vars/dockerBuild.groovy`:

```groovy
import org.example.DockerBuild

def call(Map args = [:]) {
    String image = args.image ?: "demo:${env.BUILD_NUMBER}"
    def builder = new DockerBuild(this, image)
    builder.build()
    if (args.push) {
        builder.push()
    }
    return image
}
```

Used from a Jenkinsfile as `dockerBuild image: 'me/app:1.0', push: true`.

## Step 03 - Resources

`resources/org/example/deploy.json`:

```json
{
  "environments": ["dev", "staging", "prod"],
  "timeoutMinutes": 10
}
```

Read it in a step (`libraryResource` takes a path relative to `resources/`):

```groovy
// vars/deployConfig.groovy
import groovy.json.JsonSlurper

def call() {
    String raw = libraryResource 'org/example/deploy.json'
    return new JsonSlurper().parseText(raw)
}
```

```groovy
stage('Deploy') {
    steps {
        script {
            def config = deployConfig()
            echo "environments: ${config.environments}"
        }
    }
}
```

!!! note "Resources come from libraries only"
    `libraryResource` reads from the library's `resources/` folder - not from
    the job workspace. To read a file from the checked-out repository, use
    `readFile`.

## The CPS gotchas

Pipeline code is transformed (CPS) so it can pause and resume across restarts.
That transformation cannot serialize everything:

- A class holding a non-serializable field (a file handle, a thread, an
  iterator from a closure) breaks builds with
  `java.io.NotSerializableException`.
- Implement `Serializable` on your classes and avoid storing such fields.
- Annotate methods that must run as plain Groovy with `@NonCPS`:

```groovy
@NonCPS
String firstLine(String text) {
    return text.split('\n').find { it }
}
```

Rule of thumb: `@NonCPS` for pure string/collection processing, never for
methods that call steps.

## Summary

- `src/` classes bring real structure; pass `this` to give them steps.
- `resources/` holds data, read with `libraryResource`.
- Serializable fields and `@NonCPS` keep the CPS transformer happy.

## Exercise

1. Move the JSON parsing into a `src` class and expose it through a `vars`
   step.
2. Trigger a `NotSerializableException` on purpose (store a `Thread` in a
   field) and then fix it.
