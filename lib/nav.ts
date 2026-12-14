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
    title: "Start",
    items: [{ label: "Lab Overview", slug: "overview" }],
  },
  {
    title: "Foundations",
    items: [
      { label: "00 Setup", slug: "00-Setup" },
      { label: "01 CLI Workflow", slug: "01-CLI-Workflow" },
      { label: "02 Providers", slug: "02-Providers" },
      { label: "03 Variables", slug: "03-Variables" },
      { label: "04 Outputs", slug: "04-Outputs" },
      { label: "05 Expressions & Functions", slug: "05-Expressions-Functions" },
      { label: "06 Count & For-Each", slug: "06-Count-ForEach" },
    ],
  },
  {
    title: "State & Structure",
    items: [
      { label: "07 Modules", slug: "07-Modules" },
      { label: "08 State", slug: "08-State" },
      { label: "09 Workspaces", slug: "09-Workspaces" },
    ],
  },
  {
    title: "Kubernetes Provider",
    items: [
      { label: "10 Kubernetes Provider", slug: "10-Kubernetes-Provider" },
      { label: "11 K8s Workloads", slug: "11-K8s-Workloads" },
      { label: "12 Helm Provider", slug: "12-Helm-Provider" },
      { label: "13 Import", slug: "13-Import" },
    ],
  },
  {
    title: "Advanced",
    items: [{ label: "14 Debug & Taint", slug: "14-Debug-Taint" }],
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