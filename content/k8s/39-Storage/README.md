---

# Storage: StorageClass, PersistentVolume & PersistentVolumeClaim

---

## What will we learn?

- How Kubernetes abstracts storage with the PV / PVC / StorageClass APIs
- When to use each resource - and when you should not
- The scope of every storage resource (cluster vs namespace)
- How mounts work: `volumeMounts`, `mountPath`, `subPath`, and the volume types you will actually use
- Reclaim policies, access modes, and storage capacity lifecycle
- Hands-on: static PV/PVC binding, dynamic provisioning, and a StatefulSet with stable storage

---

## Why storage is different in Kubernetes

Containers are **ephemeral**: when a container restarts, everything written to its
writable layer is lost. Kubernetes solves this with two layers:

1. **`emptyDir`** - a scratch volume that lives as long as the *pod*. Useful for
   caches and shared scratch space between containers, but the data dies with the pod.
2. **Persistent storage** - volumes whose lifecycle is independent of any pod:
   - `PersistentVolume` (**PV**) - a piece of storage in the cluster, provisioned by
     an admin or dynamically. It is a cluster-level resource, like a Node.
   - `PersistentVolumeClaim` (**PVC**) - a *request* for storage by a user/team.
     A pod uses the PVC; the control plane binds the PVC to a suitable PV.

This decoupling is the point: developers say "I need 5Gi of read-write storage",
and the cluster (via a StorageClass) finds and provisions it - the pod manifest
never mentions disks, cloud APIs, or paths.

```mermaid
graph LR
    pvc["PVC<br/>'I need 5Gi, RWO'"]
    sc["StorageClass<br/>provisioner + parameters"]
    pv["PersistentVolume<br/>actual storage"]
    pod["Pod<br/>volumeMounts"]

    pvc -->|"bound to"| pv
    sc -->|"dynamically creates"| pv
    pod -->|"mounts"| pvc
```

---

## Scope table - cluster-level vs namespace-level

Storage resources span both scopes, which trips people up constantly:

| Resource | Scope | Namespace field | Notes |
| --- | --- | --- | --- |
| `PersistentVolume` | **Cluster** | none (ignored) | Like a Node - not owned by any namespace |
| `StorageClass` | **Cluster** | none (ignored) | Like a Node - names must be unique cluster-wide |
| `PersistentVolumeClaim` | **Namespace** | `metadata.namespace` | Quota-able; a PVC only exists inside its namespace |
| `Volume` + `volumeMounts` | Namespace (pod spec) | via the pod | Declared *inside* the pod spec, not a standalone object |
| `CSIDriver` | **Cluster** | none | Registers a CSI storage driver |
| `VolumeSnapshot` / `VolumeSnapshotClass` | Snapshot: **Namespace** / Class: **Cluster** | mixed | Backup/restore layer |
| `VolumeSnapshotContent` | **Cluster** | none | The actual snapshot data record |
| `CSIStorageCapacity` | **Cluster** | none | Reported free capacity of a storage backend |

Practical consequences:

- A PVC can only bind to PVs visible **cluster-wide**; after binding, the PV is
  *owned* by that namespace (`spec.claimRef`) until released.
- Deleting a namespace deletes its PVCs - and, with `Delete` reclaim policy, the
  PVs and the data. This is the #1 storage foot-gun in tutorials.
- `kubectl get pv` works from any namespace context; `kubectl get pvc` needs
  `-n <namespace>` or `-A`.

---

## The three resources in detail

### PersistentVolume (PV)

A PV is a **storage resource in the cluster**, provisioned manually (static) or by
a StorageClass (dynamic). Key spec fields:

```yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: postgres-pv
spec:
  capacity:
    storage: 5Gi                      # size - PVs cannot be resized
  accessModes:
    - ReadWriteOnce                   # who may mount it, and how
  persistentVolumeReclaimPolicy: Retain   # Delete | Retain | Recycle (deprecated)
  storageClassName: manual            # must match the PVC's storageClassName
  hostPath:
    path: "/mnt/data"                 # the actual backing store
```

Access modes:

| Mode | Short | Meaning |
| --- | --- | --- |
| `ReadWriteOnce` | RWO | Single **node** read-write (multiple pods on that node OK) |
| `ReadOnlyMany` | ROX | Many nodes read-only |
| `ReadWriteMany` | RWX | Many nodes read-write (needs NFS/CephFS/etc - not block devices) |
| `ReadWriteOncePod` | RWOP | Single **pod** only (strongest; needs Kubernetes 1.22+) |

### PersistentVolumeClaim (PVC)

A PVC is a **request** - the developer-facing object:

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: postgres-pvc
  namespace: codewizard
spec:
  storageClassName: manual          # "" = disable dynamic provisioning
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 1Gi                  # you may get MORE than you ask for
```

Binding rules:

- The control plane finds a PV whose `storageClassName`, `accessModes` and
  capacity match. The PV may be larger than the request (1Gi request binds a 5Gi PV).
- Binding is **1:1** - a PV bound to a PVC cannot bind to another.
- Pre-bound PVs (`claimRef` already set) are skipped.
- If `storageClassName` is omitted and no default StorageClass exists, the PVC
  stays `Pending` forever - check `kubectl describe pvc` for the event.
- `volumeName` on the PVC forces binding to a specific PV (rare, but useful for
  migrating an existing PV into a namespace).

### StorageClass

A StorageClass is the **dynamic provisioning** layer - the template the
provisioner uses when a PVC has no matching PV:

```yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: fast-ssd
provisioner: kubernetes.io/aws-ebs   # or efs.csi.aws.com, pd.csi.storage.gke.io, csi.debian...
parameters:
  type: gp3
  encrypted: "true"
reclaimPolicy: Delete                # policy applied to PVs this class creates
volumeBindingMode: WaitForFirstConsumer   # Important for topology-aware storage
allowVolumeExpansion: true           # PVCs of this class can grow
```

Key fields:

| Field | Values | When it matters |
| --- | --- | --- |
| `provisioner` | in-tree plugin or CSI driver name | Always - picks who provisions |
| `parameters` | provisioner-specific | Disk type, IOPS, encryption, region |
| `reclaimPolicy` | `Delete` / `Retain` | Default is `Delete` - data is destroyed with the PVC! |
| `volumeBindingMode` | `Immediate` / `WaitForFirstConsumer` | `WaitForFirstConsumer` delays provisioning until a pod uses the PVC - required for zone-aware volumes |
| `allowVolumeExpansion` | true/false | true lets you resize PVCs online |
| `mountOptions` | e.g. `["discard"]` | Filesystem mount flags |

Check what your cluster offers:

```sh
kubectl get storageclass
# NAME                 PROVISIONER             RECLAIMPOLICY   VOLUMEBINDINGMODE      ALLOWVOLUMEEXPANSION
# standard (default)   k8s.io/minikube-hostpath   Delete          Immediate              false
# hostpath             k8s.io/minikube-hostpath   Delete          Immediate              false
```

The `(default)` marker means: PVCs **without** a `storageClassName` use it.
Set a new default:

```sh
kubectl patch storageclass fast-ssd \
  -p '{"metadata": {"annotations":{"storageclass.kubernetes.io/is-default-class":"true"}}}'
```

---

## When do we use which?

| Situation | Use |
| --- | --- |
| Cloud/CSI cluster, normal app needing persistent data | **PVC only** - let the default StorageClass provision (dynamic) |
| Need a specific disk type/size/encryption guaranteed | Define a **StorageClass**, reference it from the PVC |
| Static/NFS storage an admin already carved out, or air-gapped clusters | **PV + PVC** manually, matching `storageClassName: manual` |
| Scratch space, caches, inter-container files | **emptyDir** (no PV/PVC needed) |
| Config files, single secrets | **ConfigMap / Secret volumes** (not storage at all) |
| Multiple pods writing to one volume across nodes | PVC with **RWX** - requires an RWX-capable backend (NFS, EFS, CephFS) |
| One pod exclusively (database) | PVC with **RWO** (or RWOP for hard guarantees) |
| Stateful services with per-replica storage | **StatefulSet** + `volumeClaimTemplates` - each replica gets its own PVC |
| Resizing an existing volume | PVC with `allowVolumeExpansion: true` class - bump `resources.requests.storage` |
| Backup/restore of a volume | VolumeSnapshot + VolumeSnapshotClass |

---

## How mounts work

A pod attaches storage by declaring a **volume** and a **volumeMount** per
container:

```yaml
spec:
  containers:
    - name: postgres
      image: postgres:16
      volumeMounts:                 # WHERE and HOW it appears in the container
        - name: postgres-data      # must match a volume below
          mountPath: /var/lib/postgresql/data
          subPath: db              # optional: mount only a subdirectory
          readOnly: false          # optional: mount read-only
  volumes:                         # WHAT is mounted
    - name: postgres-data
      persistentVolumeClaim:
        claimName: postgres-pvc
```

- `volumeMounts.name` is the link between container and volume - it must match
  exactly.
- `mountPath` is the absolute path inside the container where the volume
  appears; anything previously at that path is hidden.
- `subPath` mounts only a subdirectory of the volume (great for mounting a
  single config key or splitting one PVC between containers).
- `readOnly: true` protects the data from accidental writes.

### Volume types you will actually use

| Volume type | Backed by | Scope | Use for |
| --- | --- | --- | --- |
| `persistentVolumeClaim` | A PV via a PVC | Namespace | **The standard for persistent data** |
| `emptyDir` | Node scratch dir | Pod | Caches, scratch, sidecar sharing |
| `hostPath` | Node filesystem path | Node | Debugging, local provisioners, agent Daemons (filebeat) |
| `configMap` / `secret` | ConfigMap/Secret objects | Namespace | Config files and credentials |
| `downwardAPI` | Pod metadata | Pod | Exposing pod name/labels as files |
| `nfs` | NFS server share | Cluster | Legacy shared RWX storage |
| `csi` | Any CSI driver | Cluster | Modern cloud/array storage inline |
| `projected` | Multiple sources combined | Pod | Mixing secret+configmap+downwardAPI in one mount |

`hostPath` vs PVC: `hostPath` ties data to a specific node (bad for schedulers),
but it is exactly what the local-path provisioner uses under the hood on
minikube/kind - which is why `hostPath` is fine in local labs and wrong in
production.

---

## Hands-on

### 01. Inspect what your cluster offers

```sh
kubectl get storageclass
kubectl get pv
kubectl get pvc -A
```

If `kubectl get pv` is empty, that is normal on a fresh cluster - PVs appear
once something requests storage.

### 02. Static provisioning - PV + PVC by hand

Create a PV and a PVC that explicitly match (the classic "manual" pattern):

```sh
kubectl apply -f resources/storage-static.yaml
# or fetch it from the repo:
# https://github.com/nirgeier/KubernetesLabs/blob/master/Labs/39-Storage/resources/storage-static.yaml
```

Verify the binding:

```sh
kubectl get pv
# NAME           CAPACITY   ACCESS MODES   RECLAIM POLICY   STATUS   CLAIM                        STORAGECLASS   AGE
# postgres-pv    5Gi        RWO            Retain           Bound    codewizard/postgres-pvc      manual         10s
kubectl get pvc -n codewizard
# NAME           STATUS   VOLUME        CAPACITY   ACCESS MODES   STORAGECLASS   AGE
# postgres-pvc   Bound    postgres-pv   5Gi        RWO            manual         8s
```

`STATUS: Bound` on both sides means the match worked. If the PVC is `Pending`,
describe it - the event tells you why (no capacity, no access mode, no matching
class):

```sh
kubectl describe pvc postgres-pvc -n codewizard
```

### 03. Mount the PVC in a pod

```sh
kubectl apply -f resources/storage-pod.yaml
kubectl exec web -- df -h /data
kubectl exec web -- sh -c 'echo hello > /data/test.txt && cat /data/test.txt'
# https://github.com/nirgeier/KubernetesLabs/blob/master/Labs/39-Storage/resources/storage-pod.yaml
```

Now delete the pod - the data on the PV survives. Recreate the pod and
`/data/test.txt` is still there. That is the whole point of PVs.

### 04. Dynamic provisioning - PVC only

Skip the PV entirely and let a StorageClass provision it:

```sh
kubectl apply -f resources/storage-dynamic.yaml
kubectl get pvc -n codewizard -w   # watch it go Pending -> Bound
# https://github.com/nirgeier/KubernetesLabs/blob/master/Labs/39-Storage/resources/storage-dynamic.yaml
```

Then look at the PV that appeared - it was **created by the provisioner**:

```sh
kubectl get pv
# the new PV's name often equals the PVC name; note the storage class
```

### 05. Reclaim policies - what happens to the data

With `persistentVolumeReclaimPolicy: Delete` (the dynamic default), deleting the
PVC deletes the PV **and the data**. With `Retain` (as in step 02), the PV goes
to `Released` and the data stays on disk - an admin can clean up and reuse it.

Try it safely on the static PV:

```sh
kubectl delete pvc postgres-pvc -n codewizard
kubectl get pv   # postgres-pv is now Released - data intact
```

To reuse a Released PV, clear the claim reference:

```sh
kubectl patch pv postgres-pv -p '{"spec":{"claimRef": null}}'
# the PV becomes Available again
```

### 06. Per-replica storage with a StatefulSet

StatefulSets give every replica its own PVC via `volumeClaimTemplates`:

```sh
kubectl apply -f resources/storage-statefulset.yaml
kubectl get pvc -n codewizard
# data-web-0   Bound   ...   (one PVC per replica, named <template>-<statefulset>-<ordinal>)
# https://github.com/nirgeier/KubernetesLabs/blob/master/Labs/39-Storage/resources/storage-statefulset.yaml
```

Scaling the StatefulSet down and up keeps the PVCs (they are *not* garbage
collected), so each replica returns to its own data. This is why databases and
message queues run on StatefulSets.

---

## Verify & troubleshoot

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| PVC stuck `Pending` | No PV matches class/modes/capacity, or no default class | `kubectl describe pvc` - read the event; add `storageClassName` or create a matching PV |
| PVC `Pending` + event "no persistent volumes available" | Provisioner can't run (cloud creds, CSI driver missing) | Check the provisioner pod logs; for local clusters use the hostpath class |
| Pod stuck `ContainerCreating` | Mount failed - wrong claim name/namespace | PVC must exist **in the same namespace as the pod** |
| PV stuck `Released` | Claim was deleted but policy is `Retain` | Clear `claimRef` to reuse, or delete the PV manually |
| Two pods fighting over one volume | Both mounted an RWX PV they shouldn't | Use RWO/RWOP, or give each workload its own PVC |
| `allowVolumeExpansion` errors | Class doesn't allow resizing | Recreate with a class that has `allowVolumeExpansion: true` |
| RWX claim never binds | Backend doesn't support RWX (block devices are RWO) | Use NFS/EFS/CephFS-class storage for RWX |

Useful commands:

```sh
kubectl get pv -o wide                      # all cluster storage
kubectl get pvc -A                          # claims across namespaces
kubectl describe pv <name>                  # capacity, policy, claimRef
kubectl get sc -o yaml                      # full provisioner config
kubectl exec <pod> -- mount | grep <path>   # what is actually mounted where
```

---

## Summary

| Object | Scope | Analogy | One-liner |
| --- | --- | --- | --- |
| `StorageClass` | Cluster | Disk catalogue / menu | Template that decides *how* storage is provisioned |
| `PersistentVolume` | Cluster | The disk itself | Actual storage with capacity + policy |
| `PersistentVolumeClaim` | Namespace | The order form | "I need 5Gi RWO" - bound 1:1 to a PV |
| `volumeMounts` | Pod spec | The cable | Connects a volume to a path inside the container |
| `emptyDir` | Pod | Whiteboard | Scratch space, dies with the pod |
| `volumeClaimTemplates` | StatefulSet | Bulk order form | One PVC per replica |

### Next Steps

- [Lab 09: StatefulSets](../09-StatefulSet/README.md) - where per-replica PVCs shine
- [Lab 12: WordPress + MySQL PVC](../12-Wordpress-MySQL-PVC/README.md) - a real app on PVCs
- [Lab 06: DataStore](../06-DataStore/README.md) - the config/secret side of storage
- [Lab 37: ResourceQuotas](../37-ResourceQuotas/README.md) - quota-managing PVCs