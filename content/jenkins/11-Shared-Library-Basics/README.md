# Shared Library Basics

Copy-pasting the same stages into twenty Jenkinsfiles is how pipelines rot. A
**Shared Library** puts reusable pipeline code in one versioned repository
that any job can load.

This is the first of three labs on shared libraries: structure and global
variables here, Groovy classes and resources next, versioning and testing last.

## Goals

- Understand the shared library layout: `vars/`, `src/`, `resources/`
- Create a library repository with a first global variable
- Register it as a global pipeline library
- Use it from a Jenkinsfile with `@Library`

## The layout

```text
(root)
+-- vars/                     # global variables (steps)
|   +-- hello.groovy          #   used as hello()
|   +-- hello.txt             #   help text shown in the UI
+-- src/                      # Groovy classes (Java-like packages)
|   +-- org/example/Utils.groovy
+-- resources/                # static files, loaded with libraryResource
    +-- org/example/data.json
```

![](/assets/images/shared_library/folder_structure.png)

| Folder | Contents | Accessed from a pipeline as |
| --- | --- | --- |
| `vars/` | files whose basename becomes a global variable | `hello(...)` |
| `src/` | Groovy classes, on the classpath | `import org.example.Utils` |
| `resources/` | non-Groovy files | `libraryResource 'org/example/data.json'` |

Convention: the `.groovy` filename in `vars/` is camelCase; the optional `.txt`
next to it is the documentation for the *Global Variable Reference* page.

## Step 01 - Create the repository

```sh
mkdir -p ~/jenkins-labs/shared-library && cd ~/jenkins-labs/shared-library
git init
mkdir -p vars src/org/example resources/org/example
```

Create `vars/hello.groovy`:

```groovy
def call(String name = 'world') {
    echo "Hello, ${name}, from the shared library!"
}
```

and its documentation `vars/hello.txt`:

```text
Greets someone from the shared library.

Usage: hello('Jenkins')
```

Commit and push to GitHub (the library is just a Git repository):

```sh
git add . && git commit -m "First shared library step"
git remote add origin git@github.com:<you>/jenkins-shared-library.git
git push -u origin main
```

!!! note "No GitHub? Use a local repository"
    Jenkins accepts any Git URL. Put the repo inside the mounted home, for
    example `~/jenkins-labs/jenkins_home/shared-library`, and use
    `file:///var/jenkins_home/shared-library` as the URL.

## Step 02 - Register the library

*Manage Jenkins -> System -> Global Pipeline Libraries* -> *Add*:

| Field | Value |
| --- | --- |
| Name | `my-shared-library` |
| Default version | `main` |
| Load implicitly | off (load it explicitly for now) |
| Retrieval method | Modern SCM -> Git |
| Repository URL | your repository URL |
| Credentials | only for private repositories |

Save. Jenkins does not clone the library yet - it does that the first time a
pipeline uses it.

!!! tip "Load implicitly"
    With *Load implicitly* on, every pipeline can use the library without
    `@Library`. Convenient for a company-wide library; explicit loading keeps
    pipelines readable and is the better default while learning.

## Step 03 - Use it

Create a pipeline job with:

```groovy
@Library('my-shared-library') _

pipeline {
    agent any
    stages {
        stage('Use the library') {
            steps {
                hello 'Jenkins'
                hello()               // default argument
            }
        }
    }
}
```

The first line imports the library; `_` is a placeholder because nothing is
imported by name. The output shows the greeting and the library is listed in
the build's *Pipeline Syntax*.

!!! warning "First build clones the library"
    If the build fails with `Could not resolve host` / authentication errors,
    the Jenkins agent cannot reach the repository - check the URL and
    credentials. Changes to the library only take effect on the next build
    (Jenkins re-fetches it per build).

## Step 04 - Folder-level libraries

Libraries can also be attached to a folder: *folder -> Configure -> Pipeline
Libraries*. Jobs inside the folder can use them, jobs outside cannot - a good
way to give one team its own library in a shared Jenkins.

## Summary

- `vars/` = steps, `src/` = classes, `resources/` = data files.
- A library is a Git repo registered in Jenkins and loaded via `@Library`.
- Folder-level libraries scope reuse per team.

## Exercise

1. Add `vars/greetTeam.groovy` that loops over a list and calls `hello` for
   each name.
2. Mark your library *Load implicitly* and remove the `@Library` line - then
   turn it back off and explain the difference.
