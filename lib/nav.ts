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
    title: "I · Foundations",
    items: [
      { label: "01 HCL Syntax", slug: "01-HCL-Syntax" },
      { label: "02 Setup", slug: "02-Setup" },
      { label: "03 CLI Workflow", slug: "03-CLI-Workflow" },
      { label: "04 Providers", slug: "04-Providers" },
      { label: "05 Variables", slug: "05-Variables" },
      { label: "06 Outputs", slug: "06-Outputs" },
      { label: "07 Expressions & Functions", slug: "07-Expressions-Functions" },
      { label: "08 Count & For-Each", slug: "08-Count-ForEach" },
      { label: "09 Data Sources", slug: "09-Data-Sources" },
      { label: "10 Dependencies & Lifecycle", slug: "10-Dependencies-Lifecycle" },
    ],
  },
  {
    title: "II · Structure & State",
    items: [
      { label: "11 Modules", slug: "11-Modules" },
      { label: "12 State", slug: "12-State" },
      { label: "13 State Backends", slug: "13-State-Backends" },
    ],
  },
  {
    title: "III · Kubernetes",
    items: [
      { label: "25 Workspaces", slug: "25-Workspaces" },
      { label: "26 Kubernetes Provider", slug: "26-Kubernetes-Provider" },
      { label: "27 K8s Workloads", slug: "27-K8s-Workloads" },
      { label: "28 ConfigMaps & Secrets", slug: "28-ConfigMaps-Secrets" },
      { label: "29 Manifests & RBAC", slug: "29-Manifests-RBAC" },
    ],
  },
  {
    title: "IV · Advanced & Automation",
    items: [
      { label: "30 Helm Provider", slug: "30-Helm-Provider" },
      { label: "31 Import", slug: "31-Import" },
      { label: "32 Terraform Test", slug: "32-Terraform-Test" },
      { label: "33 CI/CD", slug: "33-CI-CD" },
      { label: "34 Debug & Taint", slug: "34-Debug-Taint" },
      { label: "35 Production & Capstone", slug: "35-Production" },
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
    title: "I · Foundations",
    items: [
      { label: "01 Images & Containers", slug: "01-Images-Containers" },
      { label: "02 Dockerfile", slug: "02-Dockerfile" },
      { label: "03 Running & Networking", slug: "03-Running-Networking" },
    ],
  },
  {
    title: "II · Data & Composition",
    items: [
      { label: "04 Volumes & Storage", slug: "04-Volumes-Storage" },
      { label: "05 Docker Compose", slug: "05-Docker-Compose" },
      { label: "06 Multi-Container Apps", slug: "06-Multi-Container-Apps" },
    ],
  },
  {
    title: "III · Quality & Production",
    items: [
      { label: "07 Registries & Publishing", slug: "07-Registries-Publishing" },
      { label: "08 Security & Best Practices", slug: "08-Security-Best-Practices" },
      { label: "09 Compose at Scale", slug: "09-Compose-at-Scale" },
      { label: "10 Capstone", slug: "10-Capstone" },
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