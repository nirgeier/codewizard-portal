# CodeWizard Terraform Labs — KillerCoda scenario image
# Ubuntu-based container with Terraform and the tooling used by the labs
# (Docker, kind, kubectl, Helm) plus a welcome MOTD.

FROM ubuntu:24.04

ARG DEBIAN_FRONTEND=noninteractive
ARG TERRAFORM_VERSION=1.9.8
ARG KUBECTL_VERSION=v1.31.4
ARG KIND_VERSION=v0.25.0
ARG HELM_VERSION=v3.16.3
ARG SEMAPHORE_VERSION=2.20.23

ENV TZ=UTC \
    LANG=C.UTF-8 \
    EDITOR=nano \
    TERM=xterm-256color

# Base tooling used by every lab
RUN apt-get update && apt-get install -y --no-install-recommends \
        ca-certificates \
        curl \
        gnupg \
        git \
        unzip \
        jq \
        vim \
        nano \
        less \
        openssh-client \
        iproute2 \
        iputils-ping \
        dnsutils \
        net-tools \
        sudo \
        bash-completion \
        python3 \
        python3-pip \
        shellcheck \
    && rm -rf /var/lib/apt/lists/*

# Lab-specific tool installers (Terraform, Docker, kind, kubectl, Helm)
COPY scripts/ /tmp/scripts/

RUN bash /tmp/scripts/install-terraform.sh "${TERRAFORM_VERSION}" && \
    bash /tmp/scripts/install-docker.sh && \
    bash /tmp/scripts/install-kubectl.sh "${KUBECTL_VERSION}" && \
    bash /tmp/scripts/install-kind.sh "${KIND_VERSION}" && \
    bash /tmp/scripts/install-helm.sh "${HELM_VERSION}" && \
    bash /tmp/scripts/install-semaphore.sh "${SEMAPHORE_VERSION}" && \
    rm -rf /tmp/scripts

# Welcome MOTD ("CodeWizard Terraform Labs")
COPY scripts/setup-motd.sh /tmp/setup-motd.sh
RUN bash /tmp/setup-motd.sh && rm -f /tmp/setup-motd.sh

# Show the MOTD when an interactive shell starts
COPY scripts/welcome.sh /etc/profile.d/zz-codewizard-welcome.sh

# Semaphore UI web interface (default port 3000)
EXPOSE 3000

# Copy the lab starter files into the workspace home directory
COPY workspace/ /root/terraform-labs/

# KillerCoda scenario run-hook
COPY scenario/verify-step-01.sh /usr/local/bin/verify-step-01.sh
RUN chmod +x /usr/local/bin/verify-step-01.sh

# Default working directory for learners
WORKDIR /root/terraform-labs

# The MOTD and a quick environment check run as the login command
CMD ["/bin/bash"]