# OpenShift Labs

## About OpenShift

Red Hat OpenShift is an enterprise-ready Kubernetes container platform that provides a complete application platform for developing and deploying containerized applications. Built on proven open-source technologies, OpenShift extends Kubernetes with developer and operations-centric tools that enable:

- **Automated Operations**: Streamlined installation, upgrades, and lifecycle management
- **Developer Productivity**: Integrated CI/CD pipelines, source-to-image builds, and developer workflows
- **Enterprise Security**: Built-in security scanning, policy enforcement, and compliance controls
- **Hybrid Cloud Flexibility**: Consistent experience across on-premises, public cloud, and edge environments

## Prerequisites

Before starting these labs, make sure you have:

- Access to an OpenShift cluster (CRC, a cloud provider, or an on-premises installation)
- A basic understanding of containers and Kubernetes fundamentals
- The `oc` CLI installed and configured

## How to Use These Labs

Each lab is self-contained and includes:

- **Learning Objectives**: what you will accomplish
- **Prerequisites**: required knowledge and previous labs
- **Step-by-Step Instructions**: commands with explanations
- **Validation Steps**: how to verify success
- **Troubleshooting Tips**: common issues and solutions

The labs are designed to be followed sequentially since concepts build on each other, but experienced users can jump straight to a topic of interest.

---

**Ready to begin?** Start with [Lab 000: Setup & Token](000-SetupToken/README.md) to configure your OpenShift environment.

## Lab Index

| Lab | Topic | Description |
|-----|-------|-------------|
| [000-SetupToken](000-SetupToken/README.md) | **Getting Started** | Initial OpenShift cluster setup, accessing the web console, and obtaining/using your login token |
| [001-Verify-Cluster](001-verify-cluster/README.md) | **Health & Status** | Verify cluster health, check nodes, operators, and resource availability |
| [002-New-User](002-new-user/README.md) | **Identity Management** | Creating and managing users, roles, and RBAC configurations |
| [003-New-Project](003-new-project/README.md) | **Resource Isolation** | Creating namespaces/projects with resource quotas and limits |
| [004-Docker-Lifecycle](004-docker-lifecycle/README.md) | **Container Basics** | Building, tagging, pushing, and managing local Docker images |
| [005-Docker-Pipeline](005-docker-pipeline/README.md) | **CI/CD Foundations** | Building automated pipelines from source code to container images |
| [006-Hooks-Setup](006-hooks-setup/README.md) | **Automation Triggers** | Configuring Git hooks, build hooks, and webhooks for CI triggers |
| [007-Images-ImageStream](007-images-imagestream/README.md) | **Image Management** | Working with BuildConfigs, ImageStreams, and registry interactions |
| [008-Deploying](008-deploying/README.md) | **Deployment Strategies** | Understanding Deployments vs DeploymentConfigs, scaling and rollouts |
| [009-Services-Routes](009-services-routes/README.md) | **Network Exposure** | Exposing applications using Services, Routes, and Ingress controllers |
| [010-Monitoring](010-monitoring/README.md) | **Observability** | Implementing monitoring and alerting with Prometheus and Grafana |
| [011-Logging](011-logging/README.md) | **Log Aggregation** | Centralized logging with EFK/ELK stack for troubleshooting and analysis |
| [012-Scaling](012-scaling/README.md) | **Performance Tuning** | Horizontal Pod Autoscaling (HPA) and manual scaling strategies |
| [013-ConfigMaps-Secrets](013-configmaps-secrets/README.md) | **Configuration** | Managing application configuration with ConfigMaps and Secrets |
| [014-Persistent-Storage](014-persistent-storage/README.md) | **Storage** | Persistent volumes, claims, and storage classes |
| [015-RBAC](015-rbac/README.md) | **Access Control** | Role-based access control and security context constraints |
| [016-Templates](016-templates/README.md) | **Templating** | Creating and using OpenShift templates for application deployment |
| [017-CICD-Pipelines](017-cicd-pipelines/README.md) | **Advanced CI/CD** | Jenkins and Tekton pipelines for automated delivery |
| [018-Network-Policies](018-network-policies/README.md) | **Network Security** | Implementing network policies for pod communication control |
| [019-Quotas-Limits](019-quotas-limits/README.md) | **Resource Management** | Setting resource quotas and limit ranges for projects |
| [020-Health-Probes](020-health-probes/README.md) | **Application Health** | Configuring liveness, readiness, and startup probes |
| [021-CLI-Tasks](021-CLI-Tasks/README.md) | **Practice** | OpenShift CLI practice tasks with solutions |
