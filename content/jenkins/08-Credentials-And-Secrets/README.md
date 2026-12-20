# Credentials and Secrets

Passwords, tokens and keys never belong in a Jenkinsfile. Jenkins has a
central credential store that injects secrets into builds only when asked -
and masks them in the console log.

## Goals

- Know the credential types and where they live
- Add credentials (username/password, secret text, SSH key, secret file)
- Bind them with `withCredentials`, `environment` and `sshagent`
- Avoid leaking secrets (logs, env exports, error messages)

## Where credentials live

*Manage Jenkins -> Credentials -> System -> Global credentials*.

Each credential has:

- an **ID** (referenced from pipelines), a description and a kind
- a **scope**: *Global* (usable anywhere) or *System* (only for Jenkins
  configuration, like agent connections - not visible to jobs)

Types you will use most:

| Kind | Use |
| --- | --- |
| Username with password | Git over HTTPS, registries, APIs |
| Secret text | Tokens, API keys |
| SSH Username with private key | Git over SSH, agents |
| Secret file | kubeconfig, certificates, `.netrc` |
| Certificate | Client certificates (mTLS) |

On disk they are stored (encrypted) in `credentials.xml` + `secrets/`.

## Adding credentials

*Add Credentials* -> choose the kind. For the labs create:

1. **Secret text** `github-token` - any placeholder value for now.
2. **Username with password** `dockerhub-login` - `demo` / `demo123`.
3. **Secret file** `demo-config` - upload a small text file.

## Using them in pipelines

### withCredentials

```groovy
stage('Use secrets') {
    steps {
        withCredentials([
            string(credentialsId: 'github-token', variable: 'GH_TOKEN'),
            usernamePassword(credentialsId: 'dockerhub-login',
                             usernameVariable: 'REG_USER',
                             passwordVariable: 'REG_PASS'),
            file(credentialsId: 'demo-config', variable: 'CONFIG_FILE')
        ]) {
            // available only inside this block
            sh 'echo "user=$REG_USER"'
            sh 'echo "token length: ${#GH_TOKEN}"'
            sh 'cat "$CONFIG_FILE" | head -2'
        }
    }
}
```

Inside the block the values exist as environment variables; the file
credential is a temporary file whose path is in `CONFIG_FILE`. Outside the
block they are gone.

### environment shorthand

For plain secrets the `credentials()` helper works in `environment`:

```groovy
environment {
    GH_TOKEN = credentials('github-token')
}
```

For username/password credentials this creates `REG_USER`, `REG_PASS` and a
combined `REG` variable - mind the naming: `X = credentials('id')` exposes
`X`, `X_USR`, `X_PSW`.

### sshagent

```groovy
steps {
    sshagent(credentials: ['github-ssh-key']) {
        sh 'git clone git@github.com:me/private-repo.git'
    }
}
```

## Do not leak secrets

```groovy
// BAD - the value ends up in the console
sh "curl -H 'Authorization: $GH_TOKEN' https://api.example.com"

// GOOD - the command line is masked, but prefer not to build it at all
sh 'curl --netrc-file "$CONFIG_FILE" https://api.example.com'

// BAD - printing anything derived from a secret
echo "first 4 chars: ${GH_TOKEN.substring(0, 4)}"

// GOOD - never echo secrets; Jenkins masks exact matches only
```

!!! warning "Masking is best-effort"
    Jenkins replaces exact secret values in the log, but transformations
    (`echo $SECRET | base64`, substrings, writing to a file you then cat) leak
    them. Treat the console log as public.

## Credentials in docker login

```groovy
stage('Push image') {
    steps {
        withCredentials([usernamePassword(credentialsId: 'dockerhub-login',
                                          usernameVariable: 'REG_USER',
                                          passwordVariable: 'REG_PASS')]) {
            sh 'echo "$REG_PASS" | docker login -u "$REG_USER" --password-stdin'
        }
    }
}
```

`--password-stdin` keeps the password off the process list - a detail worth
copying everywhere.

## Summary

- One store for all secrets; pipelines reference credentials by ID.
- Bind late and narrowly (`withCredentials` around the few steps that need it).
- Logs are public: masking catches exact values, not derived ones.

## Exercise

1. Create a folder credential in a Jenkins folder and note that jobs outside
   the folder cannot see it.
2. Write a stage that fails while a credential is bound and verify the secret
   is still masked in the exception output.
