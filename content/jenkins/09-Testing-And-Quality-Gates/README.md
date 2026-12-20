# Testing and Quality Gates

A pipeline that only compiles is not CI. This lab publishes test results and
wires a SonarQube quality gate that refuses to let bad code through.

## Goals

- Publish JUnit results and coverage from a pipeline
- Run a SonarQube analysis from Jenkins
- Wait for the quality gate and fail the build when it is red
- Read the trend pages Jenkins keeps for you

## Step 01 - Test results in Jenkins

```groovy
stage('Test') {
    steps {
        sh 'mkdir -p reports && echo \'<testsuite tests="3" failures="0"><testcase name="a"/><testcase name="b"/><testcase name="c"/></testsuite>\' > reports/junit.xml'
    }
    post {
        always {
            junit 'reports/junit.xml'      // parses, stores history, marks build UNSTABLE on failures
        }
    }
}
```

`junit` also works for real frameworks - pytest, JUnit, Jest - as long as they
produce xUnit-style XML. The job page gets a *Test Result Trend* chart.

For code coverage install a coverage plugin and publish the report:

```groovy
publishCoverage adapters: [jacocoAdapter('build/reports/jacoco.xml')]
```

Static-analysis warnings (shellcheck, ESLint, compiler errors) go through
`warnings-ng`:

```groovy
recordIssues tools: [shellCheck(pattern: 'shellcheck.xml')]
```

## Step 02 - Start SonarQube

Add SonarQube to the compose file from lab 02:

```yaml
  sonarqube:
    image: sonarqube:lts-community
    container_name: sonarqube
    ports:
      - "9000:9000"
    volumes:
      - ./sonar_data:/opt/sonarqube/data
      - ./sonar_extensions:/opt/sonarqube/extensions
```

```sh
docker compose up -d sonarqube
# wait, then open http://localhost:9000 (default admin/admin, change it on first login)
```

## Step 03 - Connect Jenkins and Sonar

In SonarQube:

1. *Administration -> Security -> Users -> Tokens* - generate a token for
   `admin` (or create a dedicated user first).
2. Create a project for your repository.

In Jenkins (*Manage Jenkins -> System -> SonarQube servers*):

| Field | Value |
| --- | --- |
| Name | `sonarqube` (referenced from pipelines) |
| Server URL | `http://sonarqube:9000` (container network) or `http://localhost:9000` |
| Server authentication token | a credential of type Secret Text holding the Sonar token |

![](/assets/images/jenkins/05-01.png)

Install the **SonarQube Scanner** plugin if it is missing, then configure the
scanner tool under *Manage Jenkins -> Tools* - or let the pipeline use the
`withSonarQubeEnv` environment (it provides `SONAR_HOST_URL` and
`SONAR_AUTH_TOKEN`).

![](/assets/images/jenkins/05-02.png)

## Step 04 - Analyze and gate in the pipeline

```groovy
stage('SonarQube analysis') {
    steps {
        withSonarQubeEnv('sonarqube') {
            sh 'sonar-scanner -Dsonar.projectKey=demo -Dsonar.sources=.'
            // or: sh 'mvn sonar:sonar'
        }
    }
}

stage('Quality Gate') {
    steps {
        timeout(time: 5, unit: 'MINUTES') {
            waitForQualityGate abortPipeline: true
        }
    }
}
```

`waitForQualityGate` needs a **webhook** from SonarQube back to Jenkins:
SonarQube -> *Administration -> Webhooks* -> `http://jenkins:8080/sonarqube-webhook/`.
Without it the stage waits until the timeout.

![](/assets/images/jenkins/05-03.png)

A failing gate (`abortPipeline: true`) fails the build exactly like a failed
test - that is the point: quality is a gate, not a report.

![](/assets/images/jenkins/05-04.png)

## Step 05 - See the result

- Jenkins build page: test trend, coverage trend, Sonar link.
- SonarQube project page: bugs, code smells, coverage, duplications.

![](/assets/images/jenkins/05-05.png)

![](/assets/images/jenkins/05-06.png)

## Summary

- `junit`/`publishCoverage`/`recordIssues` turn raw reports into history.
- SonarQube server + scanner + webhook + `waitForQualityGate` = an enforced gate.

## Exercise

1. Introduce a deliberate bug in the code and confirm the quality gate fails
   the build.
2. Set `abortPipeline: false` and compare the build result.
