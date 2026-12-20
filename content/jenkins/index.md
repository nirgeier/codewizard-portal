# Jenkins Labs

A complete, hands-on Jenkins course: from your first controller in Docker to
production-grade pipelines and a versioned shared library.

This series builds one thread - install Jenkins, learn its data model, write
pipelines, distribute builds to agents, wire credentials and quality gates,
then package the reusable parts into a Jenkins Shared Library and ship it.

## What you will practice

- Jenkins architecture: controller, agents, executors, the build queue
- Running Jenkins in Docker and exploring `JENKINS_HOME`
- The Jenkins CLI
- Freestyle jobs vs. Declarative and Scripted pipelines
- Pipeline syntax in depth: `agent`, `environment`, `options`, `parameters`,
  `when`, `parallel`, `matrix`, `post`, `stash` and `retry`
- Distributed builds: labels, SSH agents and Docker agents
- Credentials and secrets: `withCredentials`, files, SSH keys, tokens
- Building, testing and pushing Docker images from a pipeline
- JUnit reports, coverage and SonarQube quality gates
- Artifacts, notifications and build badges
- Shared libraries: `vars/`, `src/`, `resources/`, versioning and dynamic loading
- Jenkins Configuration as Code (JCasC), backup and upgrades
- Security hardening: authorization, the sandbox, script approval
- A capstone: an end-to-end CI/CD pipeline powered by your own library
- Troubleshooting and the practices that keep Jenkins healthy

## Prerequisites

- Docker (or Docker Desktop) with `docker compose`
- Git
- A GitHub account is recommended (labs also work with local repositories)
- Some command-line and YAML experience; Groovy knowledge is not assumed

## How the labs are organized

Each lab is self-contained but assumes the Jenkins instance from the previous
labs is still available at http://localhost:8080. Every lab ends with a summary
of what you built and a short exercise to go further.
