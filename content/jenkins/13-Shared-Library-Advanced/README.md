# Shared Library Advanced Topics

How a library survives in a real organization: versioning, dynamic loading,
testing and trust.

## Goals

- Pin library versions (branch, tag, commit)
- Load a library dynamically inside a pipeline
- Test library code with JenkinsPipelineUnit
- Follow a review/versioning workflow that keeps pipelines stable

## Versioning

The version in `@Library` can be any ref the retrieval method understands:

```groovy
@Library('my-shared-library@main') _             // moving target - dev only
@Library('my-shared-library@v1.2.0') _           // released tag
@Library('my-shared-library@a1b2c3d') _          // exact commit
```

Set a *Default version* in the library configuration and only override when
needed. Tag releases (`git tag v1.2.0 && git push --tags`) and let pipelines
pin a tag - a broken library commit then cannot break every build at once.

```groovy
@Library(['my-shared-library@v1.2.0', 'another-lib@main']) _
```

Several libraries can be loaded in one annotation.

## Dynamic loading

The `library` step loads a library mid-pipeline - for example a version read
from a parameter or a file:

```groovy
pipeline {
    agent any
    parameters {
        string(name: 'LIB_VERSION', defaultValue: 'v1.2.0')
    }
    stages {
        stage('Load') {
            steps {
                script {
                    library "my-shared-library@${params.LIB_VERSION}"
                    hello 'dynamic'
                }
            }
        }
    }
}
```

Only `vars/` globals are directly usable after dynamic loading. Classes from
`src/` must be reached through the value the step returns:

```groovy
script {
    def lib = library 'my-shared-library@main'
    echo lib.org.example.Utils.slugify('Dynamically loaded')
}
```

## Testing library code

[JenkinsPipelineUnit](https://github.com/jenkinsci/JenkinsPipelineUnit) runs
Groovy pipeline code as a unit test with mocked steps:

```groovy
// build.gradle: testImplementation 'com.lesfurets:jenkins-pipeline-unit:1.19'
class HelloTest extends BasePipelineTest {
    @Test
    void greets() {
        def script = loadScript('vars/hello.groovy')
        script.call('unit test')
        printCallStack()
        assertCallStack().contains('hello.unit test')
    }
}
```

```sh
./gradlew test
```

You mock `sh`, `echo` and friends, so tests run in seconds without a Jenkins.

## Trust and review

!!! warning "Libraries run trusted code"
    Code from a global shared library runs **outside** the Groovy sandbox -
    it is not subject to script approval. Anyone who can push to the library
    repository can run arbitrary code on your agents and controller. Treat it
    like production code: protected branches, pull requests, review, tags.

A workflow that works:

1. Develop on a branch, test locally.
2. Pull request -> review -> merge to `main`.
3. Tag a release.
4. Pipelines pin the release tag.
5. Keep a `CHANGELOG.md` and the `vars/*.txt` documentation current.

## Organizing a large library

```text
vars/                 # public API - the steps teams call
src/com/company/
  ci/                 # generic CI helpers
  docker/             # docker wrappers
  k8s/                # kubernetes helpers
resources/com/company/
  templates/          # pod templates, config snippets
```

Keep `vars` thin (argument parsing + calls into `src`), `src` testable, and
document every public step.

## Summary

- Pin versions; `main` is for development only.
- `library` step loads dynamically; only `vars` are static then.
- Test with JenkinsPipelineUnit; review because libraries bypass the sandbox.

## Exercise

1. Create tag `v1.0.0`, then change `hello.groovy` on `main` and prove a
   pipeline pinned to `v1.0.0` still gets the old behavior.
2. Write a JenkinsPipelineUnit test asserting your `hello` step is called with
   the right argument.
