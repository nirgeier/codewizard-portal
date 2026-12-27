export interface NavItem {
  label: string;
  slug: string;
  children?: NavItem[];
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const k8sNav: NavGroup[] = [
  {
    title: "Start",
    items: [
      { label: "Start Here (Welcome)", slug: "welcome" },
      { label: "Lab Overview", slug: "overview" },
    ],
  },
  {
    title: "Getting Started",
    items: [
      { label: "00 Verify Cluster", slug: "00-VerifyCluster" },
      { label: "01 Namespace", slug: "01-Namespace" },
      { label: "02 Deployments (Imperative)", slug: "02-Deployments-Imperative" },
      { label: "03 Deployments (Declarative)", slug: "03-Deployments-Declarative" },
      { label: "04 Rollout", slug: "04-Rollout" },
      { label: "20 CronJob", slug: "20-CronJob" },
    ],
  },
  {
    title: "Networking",
    items: [
      { label: "05 Services", slug: "05-Services" },
      { label: "07 Ingress", slug: "07-nginx-Ingress" },
      { label: "10 Istio", slug: "10-Istio" },
      { label: "33 NetworkPolicies", slug: "33-NetworkPolicies" },
    ],
  },
  {
    title: "Security",
    items: [
      { label: "31 RBAC", slug: "31-RBAC" },
      { label: "32 Secrets", slug: "32-Secrets" },
      { label: "37 ResourceQuotas & LimitRanges", slug: "37-ResourceQuotas" },
    ],
  },
  {
    title: "Storage & Config",
    items: [
      { label: "06 DataStore", slug: "06-DataStore" },
      { label: "08 Kustomization", slug: "08-Kustomization" },
      { label: "39 Storage (PV/PVC/StorageClass)", slug: "39-Storage" },
      { label: "09 StatefulSet", slug: "09-StatefulSet" },
      { label: "12 Wordpress MySQL PVC", slug: "12-Wordpress-MySQL-PVC" },
    ],
  },
  {
    title: "Observability",
    items: [
      { label: "14 Logging", slug: "14-Logging" },
      { label: "15 Prometheus Grafana", slug: "15-Prometheus-Grafana" },
      { label: "29 EFK Stack", slug: "29-EFK" },
    ],
  },
  {
    title: "GitOps & CI/CD",
    items: [
      { label: "13 HelmChart", slug: "13-HelmChart" },
      { label: "18 ArgoCD", slug: "18-ArgoCD" },
      { label: "23 HelmOperator", slug: "23-HelmOperator" },
      { label: "26 Kubeapps", slug: "26-kubeapps" },
    ],
  },
  {
    title: "Advanced",
    items: [
      { label: "11 CRD Custom Resource Definition", slug: "11-CRD-Custom-Resource-Definition" },
      { label: "16 Affinity Taint Toleration", slug: "16-Affinity-Taint-Tolleration" },
      { label: "17 PodDisruptionBudgets PDB", slug: "17-PodDisruptionBudgets-PDB" },
      { label: "19 CustomScheduler", slug: "19-CustomScheduler" },
      { label: "21 KubeAPI", slug: "21-KubeAPI" },
      { label: "24 Kubebuilder", slug: "24-kubebuilder" },
      { label: "25 Krew", slug: "25-krew" },
      { label: "27 kubeadm", slug: "27-kubeadm" },
      {
        label: "28 Telepresence",
        slug: "28-Telepresence",
        children: [
          { label: "28 Examples", slug: "28-Telepresence/EXAMPLES" },
          { label: "28 Quick Reference", slug: "28-Telepresence/QUICKREF" },
          { label: "28 Troubleshooting", slug: "28-Telepresence/TROUBLESHOOTING" },
          { label: "28 Interactive Labs", slug: "28-Telepresence/labs/index" },
          { label: "28 Lab 1: Global Intercept", slug: "28-Telepresence/labs/lab1-global-intercept" },
          { label: "28 Lab 2: Volume Mounting", slug: "28-Telepresence/labs/lab2-volume-mounting" },
          { label: "28 Lab 3: Outbound Connectivity", slug: "28-Telepresence/labs/lab3-outbound-connectivity" },
          { label: "28 Lab 4: Troubleshooting", slug: "28-Telepresence/labs/lab4-troubleshooting" },
        ],
      },
      { label: "30 KEDA", slug: "30-Keda" },
      { label: "34 crictl", slug: "34-crictl" },
      { label: "36 kubectl Deep Dive", slug: "36-kubectl-Deep-Dive" },
      { label: "38 Raftt", slug: "38-Raftt" },
    ],
  },
];

export const aiNav: NavGroup[] = [
  {
    title: "Start",
    items: [{ label: "Start Here", slug: "overview" }],
  },
  {
    title: "Labs",
    items: [
      { label: "Lab 1: Environment Setup", slug: "001-Environment-Setup" },
      { label: "Lab 2: First MCP Server", slug: "lab-02-first-mcp-server" },
      { label: "Lab 3: Metrics Collection", slug: "lab-03-metrics-collection" },
    ],
  },
];

export const tfNav: NavGroup[] = [
  {
    title: "01 · Setup & Terraform CLI",
    items: [
      { label: "01 Terraform Environment Setup", slug: "01-terraform-environment-setup" },
      { label: "02 terraform version", slug: "02-terraform-version" },
      { label: "03 terraform fmt", slug: "03-terraform-fmt" },
      { label: "04 terraform init", slug: "04-terraform-init" },
      { label: "05 terraform get", slug: "05-terraform-get" },
      { label: "06 terraform validate", slug: "06-terraform-validate" },
    ],
  },
  {
    title: "02 · Core CLI Workflow",
    items: [
      { label: "07 terraform plan", slug: "07-terraform-plan" },
      { label: "08 terraform apply", slug: "08-terraform-apply" },
      { label: "09 terraform destroy", slug: "09-terraform-destroy" },
      { label: "10 terraform refresh", slug: "10-terraform-refresh" },
      { label: "11 terraform show", slug: "11-terraform-show" },
      { label: "12 terraform output", slug: "12-terraform-output" },
      { label: "13 terraform plan -destroy & -refresh-only", slug: "13-terraform-plan-destroy-and-refresh-only" },
      { label: "14 terraform apply: -auto-approve, -target & -replace", slug: "14-terraform-apply-auto-approve-target-and-replace" },
    ],
  },
  {
    title: "03 · State, Import & Advanced CLI",
    items: [
      { label: "15 terraform import", slug: "15-terraform-import" },
      { label: "16 terraform state", slug: "16-terraform-state" },
      { label: "17 terraform state mv, rm & replace", slug: "17-terraform-state-mv-rm-and-replace" },
      { label: "18 terraform console", slug: "18-terraform-console" },
      { label: "19 terraform graph", slug: "19-terraform-graph" },
      { label: "20 terraform taint & untaint", slug: "20-terraform-taint-and-untaint" },
      { label: "21 terraform providers", slug: "21-terraform-providers" },
      { label: "22 terraform login & logout", slug: "22-terraform-login-and-logout" },
      { label: "23 terraform force-unlock", slug: "23-terraform-force-unlock" },
    ],
  },
  {
    title: "04 · Variables, Functions & Loops",
    items: [
      { label: "24 Variables & Outputs", slug: "24-variables-and-outputs" },
      { label: "25 Functions: count, for_each & Loops", slug: "25-functions-count-for-each-and-loops" },
      { label: "26 Functions: strings, collections & numbers", slug: "26-functions-strings-collections-and-numbers" },
      { label: "27 Functions: conditionals, try/can & conversions", slug: "27-functions-conditionals-try-can-and-conversions" },
      { label: "28 terraform data: data sources", slug: "28-terraform-data-data-sources" },
    ],
  },
  {
    title: "05 · Workspaces & Modules",
    items: [
      { label: "29 Workspaces", slug: "29-workspaces" },
      { label: "30 Modules", slug: "30-modules" },
    ],
  },
  {
    title: "06 · Backends & Templates",
    items: [
      { label: "31 Remote State & S3 Backends", slug: "31-remote-state-and-s3-backends" },
      { label: "32 Templates & templatefile", slug: "32-templates-and-templatefile" },
    ],
  },
  {
    title: "07 · Kubernetes & Helm",
    items: [
      { label: "33 Kubernetes Provider", slug: "33-kubernetes-provider" },
      { label: "34 Helm Provider", slug: "34-helm-provider" },
    ],
  },
  {
    title: "08 · Debugging & Validation",
    items: [
      { label: "35 Debugging & Validation", slug: "35-debugging-and-validation" },
    ],
  },
  {
    title: "09 · Drift & Multiple Environments",
    items: [
      { label: "36 State Drift & Reconciliation", slug: "36-state-drift-and-reconciliation" },
      { label: "37 Managing Multiple Environments", slug: "37-managing-multiple-environments" },
    ],
  },
  {
    title: "10 · Testing, CI/CD & Best Practices",
    items: [
      { label: "38 Testing Terraform Code", slug: "38-testing-terraform-code" },
      { label: "39 CI/CD: GitHub Actions Workflows", slug: "39-ci-cd-github-actions-workflows" },
      { label: "40 Best Practices & Common Mistakes", slug: "40-best-practices-and-common-mistakes" },
    ],
  },
  {
    title: "11 · Capstone Project",
    items: [
      { label: "41 Capstone: AWS App with Terraform", slug: "41-capstone-aws-app-with-terraform" },
    ],
  },
  {
    title: "12 · Packer & Terraformer",
    items: [
      { label: "42 Packer: Building Machine Images", slug: "42-packer-building-machine-images" },
      { label: "43 Terraformer: Reverse Terraform", slug: "43-terraformer-reverse-terraform" },
    ],
  },
  {
    title: "13 · Secrets Management with Vault",
    items: [
      { label: "44 Vault + Terraform: Secrets Management", slug: "44-vault-terraform-secrets-management" },
    ],
  },
  {
    title: "14 · AWS Emulator Labs",
    items: [
      { label: "45 AWS Emulator Setup", slug: "45-aws-emulator-setup" },
      { label: "46 First AWS Resource: S3", slug: "46-first-aws-resource-s3" },
      { label: "47 Variables & Outputs: SQS", slug: "47-variables-and-outputs-sqs" },
      { label: "48 DynamoDB & References", slug: "48-dynamodb-and-references" },
      { label: "49 Data Sources", slug: "49-data-sources" },
      { label: "50 count & for_each", slug: "50-count-and-for-each" },
      { label: "51 Import", slug: "51-import" },
      { label: "52 Drift Detection", slug: "52-drift-detection" },
      { label: "53 Destroy & Cleanup", slug: "53-destroy-and-cleanup" },
    ],
  },
];

export const aiChampionsNav: NavGroup[] = [
  {
    title: "Start",
    items: [{ label: "Programme Overview", slug: "overview" }],
  },
  {
    title: "Day 1 · Foundations, Copilot & agents",
    items: [
      { label: "01 AI Foundations", slug: "01-AI-Foundations" },
      { label: "02 Prompt Engineering", slug: "02-Prompt-Engineering" },
      { label: "03 Copilot Tools", slug: "03-Copilot-Tools" },
      { label: "04 GitHub Copilot", slug: "04-GitHub-Copilot" },
      { label: "05 AI Agents & Value", slug: "05-AI-Agents-Value" },
    ],
  },
  {
    title: "Day 2 · Agents & connections",
    items: [
      { label: "06 Copilot Studio", slug: "06-Copilot-Studio" },
      { label: "07 Agent Skills", slug: "07-Agent-Skills" },
      { label: "08 MCP Connections", slug: "08-MCP-Connections" },
      { label: "09 Agent Evaluation", slug: "09-Agent-Evaluation" },
    ],
  },
  {
    title: "Day 3 · Adoption & ROI",
    items: [
      { label: "10 Use Cases", slug: "10-Use-Cases" },
      { label: "11 Impact & ROI", slug: "11-Impact-ROI" },
      { label: "12 Responsible Use", slug: "12-Responsible-Use" },
      { label: "13 Adoption & Clinics", slug: "13-Adoption-Clinics" },
      { label: "14 Capstone", slug: "14-Capstone" },
    ],
  },
];

export const attNav: NavGroup[] = [
  {
    title: "Start",
    items: [{ label: "Workshop Overview", slug: "overview" }],
  },
  {
    title: "Module 1 · SRE Auto-Fix Workflow",
    items: [
      { label: "01 SRE Auto-Fix Workflow", slug: "01-SRE-Auto-Fix-Workflow" },
      { label: "02 Lab: Investigate the Incident", slug: "02-Lab-Investigate-Incident" },
      { label: "03 Lab: Remediate the BRICS Repo", slug: "03-Lab-Remediate-BRICS" },
    ],
  },
  {
    title: "Module 2 · Guardrails for AI Infrastructure",
    items: [
      { label: "04 Guardrails for AI-Driven Ops", slug: "04-Guardrails-AI-Infra" },
      { label: "05 Lab: Environment Permissions", slug: "05-Lab-Environment-Permissions" },
      { label: "06 Lab: Approval, Audit & Rollback", slug: "06-Lab-Approval-Audit-Rollback" },
    ],
  },
  {
    title: "Module 3 · Frontier Models for DevOps",
    items: [
      { label: "07 Frontier Models for DevOps", slug: "07-Frontier-Models-DevOps" },
      { label: "08 Lab: Model Comparison", slug: "08-Lab-Model-Comparison" },
      { label: "09 Lab: Orchestration & Optimization", slug: "09-Lab-Orchestration-Optimization" },
    ],
  },
  {
    title: "Capstone",
    items: [
      { label: "10 Capstone: Auto-Fix Pipeline", slug: "10-Capstone-Auto-Fix-Pipeline" },
    ],
  },
];

/** Flat ordered slug list for prev/next pagination. */
export function flatSlugs(groups: NavGroup[]): string[] {
  const out: string[] = [];
  for (const g of groups) {
    for (const item of g.items) {
      out.push(item.slug);
      for (const c of item.children ?? []) out.push(c.slug);
    }
  }
  return out;
}

/* ===== New portal courses: Docker, Ansible, Claude, n8n =====
 * Flat lab lists, same pattern as tfNav. */

export const dockerNav: NavGroup[] = [
  {
    title: "All labs",
    items: [
      { label: "01 Images & Containers", slug: "01-Images-Containers" },
      { label: "02 First Dockerfile", slug: "02-First-Dockerfile" },
      { label: "03 Layers & Caching", slug: "03-Layers-Caching" },
      { label: "04 Volumes & Storage", slug: "04-Volumes-Storage" },
      { label: "05 Networks & Communication", slug: "05-Networks-Communication" },
      { label: "06 Docker Compose", slug: "06-Docker-Compose" },
      { label: "07 Registries & Publishing", slug: "07-Registries-Publishing" },
      { label: "08 Image Security", slug: "08-Image-Security" },
      { label: "09 Docker in CI", slug: "09-Docker-in-CI" },
      { label: "10 Capstone", slug: "10-Capstone" },
      { label: "11 Docker CLI", slug: "11-DockerCli" },
      { label: "12 Dockerfile Basics", slug: "12-DockerFile" },
      { label: "13 Dockerfile Multi-Stage", slug: "13-DockerFile-MultiStage" },
      { label: "14 Local Registry", slug: "14-LocalRegistry" },
      { label: "15 Docker Compose Stack", slug: "15-DockerCompose-Basics" },
      { label: "16 Compose Environments", slug: "16-DockerCompose-env" },
      { label: "17 Docker Compose Fragments", slug: "17-DockerCompose-fragments" },
      { label: "18 CRI crictl", slug: "18-crictl" },
      { label: "19 Dive Layers", slug: "19-dive-layers" },
      { label: "20 Docker Bake", slug: "20-bake" },
      { label: "21 Security & Trust", slug: "21-Security-Trust" },
      { label: "22 gVisor Seccomp", slug: "22-gvisor" },
      { label: "23 Cgroups", slug: "23-Cgroup" },
      { label: "24 Docker Daemon", slug: "24-DockerDaemon" },
      { label: "25 Networking", slug: "25-Networking" },
      { label: "26 Advanced Build", slug: "26-Advanced-Build" },
      { label: "27 Logging", slug: "27-Logging" },
      { label: "28 Dockhand", slug: "28-Dockhand" },
      { label: "29 Containerd CLI (ctr)", slug: "29-Ctr" },
      { label: "30 CRI Debugging (crictl)", slug: "30-Crictl" },
      { label: "31 Nerdctl", slug: "31-Nerdctl" },
      { label: "32 Hands-On Intro", slug: "32-Hands-On" },
      { label: "33 Docker CLI Tasks", slug: "33-Docker-CLI-Tasks" },
      { label: "34 Docker Basics Tasks", slug: "34-DockerBasics" },
      { label: "35 Docker Compose Tasks", slug: "35-DockerCompose" },
      { label: "36 Dockerfile Tasks", slug: "36-DockerFile" },
      { label: "37 Docker Network Tasks", slug: "37-DockerNetwork" },
    ],
  },
];

export const ansibleNav: NavGroup[] = [
  {
    title: "I · Foundations",
    items: [
      { label: "01 Installation & First Playbook", slug: "01-Installation-First-Playbook" },
      { label: "02 Inventory & Hosts", slug: "02-Inventory-Hosts" },
      { label: "03 Ad-Hoc Commands", slug: "03-Ad-Hoc-Commands" },
    ],
  },
  {
    title: "II · Playbook Building",
    items: [
      { label: "04 Variables", slug: "04-Variables" },
      { label: "05 Conditions & Loops", slug: "05-Conditions-Loops" },
      { label: "06 Handlers & Templates", slug: "06-Handlers-Templates" },
    ],
  },
  {
    title: "III · Reuse & Scale",
    items: [
      { label: "07 Roles", slug: "07-Roles" },
      { label: "08 Vault & Secrets", slug: "08-Vault-Secrets" },
      { label: "09 Dynamic Inventory & Cloud", slug: "09-Dynamic-Inventory-Cloud" },
      { label: "10 Capstone", slug: "10-Capstone" },
    ],
  },
];

export const claudeNav: NavGroup[] = [
  {
    title: "I · Foundations",
    items: [
      { label: "01 Claude Basics", slug: "01-Claude-Basics" },
      { label: "02 Prompting Claude", slug: "02-Prompting-Claude" },
      { label: "03 Projects & Knowledge", slug: "03-Projects-Knowledge" },
    ],
  },
  {
    title: "II · Claude at Work",
    items: [
      { label: "04 Claude Code", slug: "04-Claude-Code" },
      { label: "05 Artifacts & Workflows", slug: "05-Artifacts-Workflows" },
      { label: "06 API Fundamentals", slug: "06-API-Fundamentals" },
    ],
  },
  {
    title: "III · Advanced",
    items: [
      { label: "07 The Model Context Protocol", slug: "07-MCP" },
      { label: "08 Building MCP Servers", slug: "08-Building-MCP-Servers" },
      { label: "09 Agents & Tool Use", slug: "09-Agents-Tool-Use" },
      { label: "10 Production & Capstone", slug: "10-Production-Capstone" },
    ],
  },
];

export const n8nNav: NavGroup[] = [
  {
    title: "I · Foundations",
    items: [
      { label: "01 Installation & First Workflow", slug: "01-Installation-First-Workflow" },
      { label: "02 Nodes & Triggers", slug: "02-Nodes-Triggers" },
      { label: "03 Data Flow & Expressions", slug: "03-Data-Flow-Expressions" },
    ],
  },
  {
    title: "II · Integration Patterns",
    items: [
      { label: "04 HTTP & Webhooks", slug: "04-HTTP-Webhooks" },
      { label: "05 Databases & Sheets", slug: "05-Databases-Sheets" },
      { label: "06 AI Nodes", slug: "06-AI-Nodes" },
    ],
  },
  {
    title: "III · Production",
    items: [
      { label: "07 Error Handling & Retries", slug: "07-Error-Handling-Retries" },
      { label: "08 Sub-workflows & Functions", slug: "08-Sub-workflows-Functions" },
      { label: "09 Deployment & Scaling", slug: "09-Deployment-Scaling" },
      { label: "10 Capstone", slug: "10-Capstone" },
    ],
  },
];