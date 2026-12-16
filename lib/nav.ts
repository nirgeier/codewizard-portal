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