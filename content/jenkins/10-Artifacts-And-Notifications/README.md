# Artifacts and Notifications

Builds produce files worth keeping and events worth telling people about.
This lab handles both - and keeps build history from growing forever.

## Goals

- Archive artifacts and fingerprints
- Share files between stages/agents with `stash`/`unstash`
- Send email and Slack notifications from `post` blocks
- Expose a build status badge
- Configure build retention

## Archiving artifacts

```groovy
post {
    success {
        archiveArtifacts artifacts: 'dist/**', fingerprint: true, allowEmptyArchive: false
    }
    always {
        archiveArtifacts artifacts: 'reports/**', allowEmptyArchive: true
    }
}
```

- Artifacts are stored with the build (`jobs/<job>/builds/<n>/archive/`) and
  downloadable from the build page.
- `fingerprint: true` tracks *which* builds produced a given file - useful to
  answer "which build shipped this jar?".
- `allowEmptyArchive` avoids failing the build when nothing matched.

## stash / unstash between stages

Archived artifacts are for humans and history; the stash is for the pipeline
itself:

```groovy
stage('Build') {
    steps {
        sh 'mkdir -p dist && echo app > dist/app.txt'
        stash includes: 'dist/**', name: 'dist'
    }
}
stage('Verify on another agent') {
    agent { label 'linux' }
    steps {
        unstash 'dist'
        sh 'cat dist/app.txt'
    }
}
```

The stash is deleted when the build ends.

## Notifications

### Email

Configure an SMTP server under *Manage Jenkins -> System -> E-mail
Notification* (for labs, use a MailHog container: `axllent/mailpit` on port
8025/1025).

```groovy
post {
    failure {
        mail to: 'team@example.com',
             subject: "[Jenkins] ${env.JOB_NAME} #${env.BUILD_NUMBER} failed",
             body: "See ${env.BUILD_URL}console"
    }
    fixed {
        mail to: 'team@example.com',
             subject: "[Jenkins] ${env.JOB_NAME} is back to green",
             body: "Thanks for the fix: ${env.BUILD_URL}"
    }
}
```

### Slack

With the Slack plugin configured (*Manage Jenkins -> System -> Slack*) and a
token credential:

```groovy
post {
    success { slackSend channel: '#ci', color: 'good', message: "OK: ${env.JOB_NAME} #${env.BUILD_NUMBER}" }
    failure { slackSend channel: '#ci', color: 'danger', message: "FAIL: ${env.JOB_NAME} #${env.BUILD_NUMBER} ${env.BUILD_URL}" }
}
```

!!! tip "Notify on what matters"
    A message for every build trains people to ignore messages. Notify on
    `failure`, `fixed` and `unstable` - plus deployments.

## Build badges

Jenkins exposes a status image per job:

```text
http://localhost:8080/buildStatus/icon?job=hello-pipeline&subject=build
http://localhost:8080/job/hello-pipeline/badge/icon
```

Embed it in a README or dashboard. For a wall display, the *Build Monitor*
view plugin shows many jobs as cards.

## Build retention

Builds eat disk: logs, artifacts, workspaces. Keep history deliberate:

```groovy
options {
    buildDiscarder(logRotator(numToKeepStr: '30', artifactNumToKeepStr: '10'))
}
```

Or per job in the UI (*Discard old builds*), or globally under *Manage Jenkins
-> System -> Global Build Discarders*.

## Summary

- Archive what you must keep; stash what flows through the pipeline.
- Notify on state changes, not every build.
- Retention policy is part of pipeline hygiene.

## Exercise

1. Add a `fixed` notification and trigger it by failing a build, then fixing it.
2. Archive a large fake artifact and check the disk usage before and after a
   `buildDiscarder` cleanup.
