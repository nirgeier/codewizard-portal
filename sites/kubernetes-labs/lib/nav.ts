export interface NavItem {
  label: string;
  slug: string;
  children?: NavItem[];
}

export interface NavGroup {
  title: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  items: NavItem[];
}

export const k8sNav: NavGroup[] = [
  {
    title: "Start",
    level: "Beginner",
    items: [
      { label: "Start Here (Welcome)", slug: "welcome" },
      { label: "Lab Overview", slug: "index" },
    ],
  },
  {
    title: "Getting Started",
    level: "Beginner",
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
    level: "Intermediate",
    items: [
      { label: "05 Services", slug: "05-Services" },
      { label: "07 Nginx Ingress", slug: "07-nginx-Ingress" },
      { label: "10 Istio", slug: "10-Istio" },
      { label: "33 NetworkPolicies", slug: "33-NetworkPolicies" },
    ],
  },
  {
    title: "Security",
    level: "Intermediate",
    items: [
      { label: "31 RBAC", slug: "31-RBAC" },
      { label: "32 Secrets", slug: "32-Secrets" },
      { label: "37 ResourceQuotas & LimitRanges", slug: "37-ResourceQuotas" },
    ],
  },
  {
    title: "Storage & Config",
    level: "Intermediate",
    items: [
      { label: "06 DataStore", slug: "06-DataStore" },
      { label: "08 Kustomization", slug: "08-Kustomization" },
      { label: "09 StatefulSet", slug: "09-StatefulSet" },
      { label: "12 Wordpress MySQL PVC", slug: "12-Wordpress-MySQL-PVC" },
    ],
  },
  {
    title: "Observability",
    level: "Advanced",
    items: [
      { label: "14 Logging", slug: "14-Logging" },
      { label: "15 Prometheus Grafana", slug: "15-Prometheus-Grafana" },
      { label: "29 EFK Stack", slug: "29-EFK" },
    ],
  },
  {
    title: "GitOps & CI/CD",
    level: "Advanced",
    items: [
      { label: "13 HelmChart", slug: "13-HelmChart" },
      { label: "18 ArgoCD", slug: "18-ArgoCD" },
      { label: "23 HelmOperator", slug: "23-HelmOperator" },
      { label: "26 Kubeapps", slug: "26-kubeapps" },
    ],
  },
  {
    title: "Advanced",
    level: "Advanced",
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
  {
    title: "Tasks",
    level: "Intermediate",
    items: [
      { label: "Tasks Overview", slug: "Tasks/index" },
      { label: "Kubernetes CLI Tasks", slug: "Tasks/Kubernetes-CLI-Tasks" },
      { label: "Kubernetes Service Tasks", slug: "Tasks/Kubernetes-Service-Tasks" },
      { label: "Kubernetes Helm Tasks", slug: "Tasks/Kubernetes-Helm-Tasks" },
      { label: "Kubernetes ArgoCD Tasks", slug: "Tasks/Kubernetes-ArgoCD-Tasks" },
      { label: "Kubernetes Scheduling Tasks", slug: "Tasks/Kubernetes-Scheduling-Tasks" },
      { label: "Kubernetes Kubebuilder Tasks", slug: "Tasks/Kubernetes-Kubebuilder-Tasks" },
      { label: "Kubernetes KEDA Tasks", slug: "Tasks/Kubernetes-KEDA-Tasks" },
      { label: "Harbor + ArgoCD Airgap Tasks", slug: "Tasks/Kubernetes-Harbor-ArgoCD-Airgap-Tasks" },
    ],
  },
];

/** Flat ordered slug list for prev/next pagination. */
export function flatSlugs(groups: NavGroup[] = k8sNav): string[] {
  const out: string[] = [];
  for (const g of groups) {
    for (const item of g.items) {
      out.push(item.slug);
      for (const c of item.children ?? []) out.push(c.slug);
    }
  }
  return out;
}

/** Find the nav group that owns a slug. */
export function groupOf(slug: string): NavGroup | undefined {
  return k8sNav.find((g) =>
    g.items.some((i) => i.slug === slug || (i.children ?? []).some((c) => c.slug === slug))
  );
}

/** Find the nav label for a slug. */
export function labelOf(slug: string): string | undefined {
  for (const g of k8sNav) {
    for (const i of g.items) {
      if (i.slug === slug) return i.label;
      const child = (i.children ?? []).find((c) => c.slug === slug);
      if (child) return child.label;
    }
  }
  return undefined;
}
