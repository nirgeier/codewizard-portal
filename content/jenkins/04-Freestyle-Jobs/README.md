# Freestyle Jobs

Freestyle jobs are Jenkins' classic, form-driven job type. You will still meet
them in the wild (and in many plugins), and they show the concepts - SCM
checkout, build steps, post-build actions, triggers - that pipelines later
express as code.

## Goals

- Create a freestyle job with parameters and a shell step
- Check out source from Git
- Archive an artifact and publish a JUnit report
- Trigger builds on a schedule and from SCM polling
- Read the console output and workspace

## Step 01 - Create the job

*New Item -> Freestyle project*, name it `hello-freestyle`.

![](/assets/images/jenkins/04-01.png)

Add a **string parameter** `NAME` with default `Jenkins World` (*This project
is parameterized*), and a shell build step:

```sh
#!/bin/bash
echo "Hello, ${NAME}!"
echo "Built on $(hostname) at $(date)"
mkdir -p reports
echo '<testsuite tests="1"><testcase name="smoke"/></testsuite>' > reports/junit.xml
echo "artifact-$BUILD_NUMBER" > artifact.txt
```

![](/assets/images/jenkins/04-02.png)

Save, then *Build with Parameters*.

![](/assets/images/jenkins/04-03.png)

## Step 02 - Read the result

Open the build and inspect:

- **Console Output** - every command and its output

![](/assets/images/jenkins/04-04.png)

- **Workspace** - the directory the build ran in, including `artifact.txt`

![](/assets/images/jenkins/04-05.png)

Useful environment variables available in every build: `BUILD_NUMBER`,
`BUILD_URL`, `JOB_NAME`, `WORKSPACE`, `NODE_NAME`, `GIT_COMMIT`.

## Step 03 - Archive artifacts and publish tests

In *Post-build Actions* add:

- **Archive the artifacts**: `artifact.txt`
- **Publish JUnit test result report**: `reports/junit.xml`

Run again: the build page now shows the archived file and a test result
badge. Artifacts are stored per build under `jobs/<job>/builds/<n>/archive`.

## Step 04 - Check out source

In *Source Code Management* choose **Git** and point it at a repository -
for example a repo of your own:

```text
https://github.com/<you>/<repo>.git
```

Add a shell step that lists what Jenkins checked out:

```sh
ls -la
git log --oneline -3
```

!!! note "Credentials for private repositories"
    Jenkins stores Git credentials under *Manage Jenkins -> Credentials* and
    you select them here in the job. Lab 08 covers credential types in depth.

## Step 05 - Triggers

- **Build periodically**: `H/15 * * * *` - every 15 minutes, `H` spreads
  load across the hour.
- **Poll SCM**: `H/5 * * * *` - checks the repository and builds on changes.
- **GitHub hook trigger** - instant builds via webhook (needs a public URL).

Save and watch the *Build History* sidebar.

## Step 06 - Disable and delete

A freestyle job is disposable state in `JENKINS_HOME/jobs/hello-freestyle`.
*Disable Project* stops triggers; *Delete Project* removes it (and its builds).

## Summary

- Freestyle jobs cover checkout + steps + publishers + triggers via forms.
- Console output, workspace and archived artifacts are where you debug.
- Pipelines replace this with a Jenkinsfile - next lab.

## Exercise

1. Add a boolean parameter `FAIL` and make the shell step exit 1 when it is
   true. Observe the build result and how the JUnit publisher still runs.
2. Archive both `artifact.txt` and the `reports/` folder.
