# FramGO Kubernetes (EKS) DevOps Runbook

This runbook is a hands-on guide for DevOps engineers managing the **FramGO** microservices on Amazon EKS using Kustomize.

---

## 1. Repository Layout (`k8s/`)

```text
k8s/
├── base/
│   ├── kustomization.yaml                 # Combines all base resources
│   ├── api-gateway/
│   │   ├── deployment.yaml                # Port 4000, /healthz & /readyz, non-root
│   │   ├── service.yaml                   # ClusterIP :4000
│   │   └── ingress.yaml                   # AWS ALB Ingress (HTTPS 443 + HTTP->HTTPS redirect)
│   ├── auth-service/                      # Port 4001, ClusterIP, DB: kinetic_auth
│   ├── catalog-service/                   # Port 4002, ClusterIP, DB: kinetic_catalog
│   ├── cart-service/                      # Port 4003, ClusterIP, DB: kinetic_cart
│   ├── order-service/                     # Port 4004, ClusterIP, DB: kinetic_order
│   ├── payment-service/                   # Port 4005, ClusterIP, DB: kinetic_payment + webhook secret
│   └── external-secrets/
│       ├── secret-store.yaml              # ServiceAccount (IRSA) + SecretStore (AWS Secrets Manager)
│       └── external-secrets.yaml          # ExternalSecret definitions (db, jwt, payment)
└── overlays/
    ├── dev/
    │   ├── kustomization.yaml             # Namespace: dev, ConfigMap, ECR dev-latest tags
    │   ├── namespace.yaml
    │   ├── ingress-patch.yaml             # host: api-dev.example.com, group: framgo-dev
    │   ├── replicas-patch.yaml            # 1 replica for all 6 services
    │   └── external-secrets-patch.yaml    # Secrets Manager prefix: framgo/dev/*
    ├── qa/
    │   ├── kustomization.yaml             # Namespace: qa, ConfigMap, ECR qa-latest tags
    │   ├── namespace.yaml
    │   ├── ingress-patch.yaml             # host: api-qa.example.com, group: framgo-qa
    │   ├── replicas-patch.yaml            # 1 replica for all 6 services
    │   └── external-secrets-patch.yaml    # Secrets Manager prefix: framgo/qa/*
    └── prod/
        ├── kustomization.yaml             # Namespace: prod, ConfigMap, ECR prod-latest tags + HPA
        ├── namespace.yaml
        ├── ingress-patch.yaml             # host: api.example.com, group: framgo-prod
        ├── replicas-patch.yaml            # 3 replicas for api-gateway, 2 for backend + higher limits
        ├── external-secrets-patch.yaml    # Secrets Manager prefix: framgo/prod/*
        └── hpa.yaml                       # CPU 70% HPA (GW: 3-10, Services: 2-6)
```

---

## 2. Security & Reliability Standards Built Into Every Pod

Every microservice `Deployment` in `k8s/base/` enforces:
- **Non-root execution**: Matches `USER node` in the Dockerfiles (`runAsNonRoot: true`, `runAsUser: 1000`, `runAsGroup: 1000`, `fsGroup: 1000`, `seccompProfile: RuntimeDefault`).
- **Hardened container context**: `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`, `capabilities.drop: ["ALL"]`, with an `emptyDir` mounted at `/tmp`.
- **Health Probes**:
  - `livenessProbe`: `GET /healthz` (initial delay `15s`, period `20s`)
  - `readinessProbe`: `GET /readyz` (initial delay `10s`, period `10s`) — verifies downstream connectivity (DB / services) before receiving ALB or Service traffic.
- **Automatic Rolling Restarts on Config Change**: `configMapGenerator` in each overlay appends a content hash to `framgo-config`, so any ConfigMap edit triggers a rolling update automatically.

---

## 3. EKS Cluster Prerequisites

Before applying these manifests to a new EKS cluster, ensure the following cluster add-ons and AWS resources exist:

1. **AWS Load Balancer Controller** installed in `kube-system` (required for `ingressClassName: alb`).
2. **External Secrets Operator (ESO)** installed in `external-secrets` namespace (provides `SecretStore` and `ExternalSecret` CRDs `external-secrets.io/v1beta1`).
3. **Kubernetes Metrics Server** installed (required for `HorizontalPodAutoscaler` in `prod`).
4. **Amazon ECR Repositories** created for all 6 services:
   - `framgo/api-gateway`, `framgo/auth-service`, `framgo/catalog-service`, `framgo/cart-service`, `framgo/order-service`, `framgo/payment-service`.
5. **IAM Role for ESO (IRSA)**: An IAM role (`framgo-eso-secrets-role`) with `secretsmanager:GetSecretValue` and `secretsmanager:DescribeSecret` permissions, trusting the `framgo-eso-sa` ServiceAccount in `dev`, `qa`, and `prod` namespaces.
6. **AWS Secrets Manager Entries** created for each environment (`<env>` = `dev`, `qa`, `prod`):
   - `framgo/<env>/db` -> JSON keys: `DB_USER`, `DB_PASSWORD`
   - `framgo/<env>/jwt` -> JSON keys: `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`
   - `framgo/<env>/payment` -> JSON key: `PAYMENT_WEBHOOK_SECRET`
7. **Amazon RDS PostgreSQL**: Accessible from EKS worker node security groups on port `5432` with databases `kinetic_auth`, `kinetic_catalog`, `kinetic_cart`, `kinetic_order`, and `kinetic_payment`.
8. **ACM TLS Certificate**: Issued in the EKS region for your API domains (`api-dev.*`, `api-qa.*`, `api.*`).

---

## 4. First-Time Configuration (Placeholders to Replace)

Search and replace these placeholders before your first `kubectl apply`:

| Placeholder | Where It Appears | Replace With |
| :--- | :--- | :--- |
| `AWS_ACCOUNT_ID` | `k8s/base/**/deployment.yaml`, `ingress.yaml`, `secret-store.yaml`, `overlays/*/kustomization.yaml` | Your 12-digit AWS account ID |
| `AWS_REGION` | `k8s/base/**/deployment.yaml`, `ingress.yaml`, `secret-store.yaml`, `overlays/*/kustomization.yaml` | Target AWS region (e.g. `us-east-1`) |
| `ACM_CERT_ID` | [ingress.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/base/api-gateway/ingress.yaml) | Your ACM certificate UUID |
| `*.xxxxxxxxxxxx.*.rds.amazonaws.com` | `overlays/{dev,qa,prod}/kustomization.yaml` | Actual RDS endpoints per service/env |
| `*.example.com` | `overlays/{dev,qa,prod}/kustomization.yaml` & `ingress-patch.yaml` | Your real frontend (`CORS_ORIGIN`) and API domains |

---

## 5. Day-to-Day Operations

### Preview Rendered Manifests (Dry Run)
Always inspect the generated YAML before applying to a cluster:
```powershell
kubectl kustomize k8s/overlays/dev
kubectl kustomize k8s/overlays/qa
kubectl kustomize k8s/overlays/prod
```

### Deploy an Environment
```powershell
# Deploy Dev
kubectl apply -k k8s/overlays/dev

# Deploy QA
kubectl apply -k k8s/overlays/qa

# Deploy Prod
kubectl apply -k k8s/overlays/prod
```

### Verify Rollout, Secrets & Ingress
```powershell
# Check pod status and replicas
kubectl get pods -n prod

# Watch rollout status for all deployments
kubectl rollout status deployment -n prod

# Verify ExternalSecrets synced from AWS Secrets Manager
kubectl get externalsecrets -n prod
kubectl get secrets -n prod

# Get the provisioned ALB DNS name
kubectl get ingress -n prod
```

### Update an Image Tag in CI/CD
When deploying a specific Git SHA tag from CI/CD without editing YAML manually, you can run `kustomize edit set image` in the overlay directory before `kubectl apply -k`:
```powershell
cd k8s/overlays/prod
kustomize edit set image AWS_ACCOUNT_ID.dkr.ecr.AWS_REGION.amazonaws.com/framgo/api-gateway=AWS_ACCOUNT_ID.dkr.ecr.AWS_REGION.amazonaws.com/framgo/api-gateway:<GIT_SHA>
kubectl apply -k .
```

### Rollback a Deployment
```powershell
kubectl rollout undo deployment/api-gateway -n prod
```

---

## 6. Troubleshooting Quick Checks

| Symptom | Command to Inspect | Common Cause |
| :--- | :--- | :--- |
| Pods stuck in `CreateContainerConfigError` | `kubectl describe pod <pod> -n <env>` | `ExternalSecret` has not created `framgo-*-secrets` yet; check `kubectl describe externalsecret -n <env>` and IRSA role trust policy. |
| Pods failing `readinessProbe` (`/readyz`) | `kubectl logs <pod> -n <env>` | RDS security group blocks EKS nodes on port `5432`, wrong `*_DB_HOST`, or wrong DB credentials. |
| ALB not provisioned on Ingress | `kubectl describe ingress api-gateway-ingress -n <env>` | AWS Load Balancer Controller not installed, missing subnet tags, or invalid `certificate-arn`. |
| `prod` HPA shows `<unknown>` CPU | `kubectl get hpa -n prod` | `metrics-server` is not installed in the EKS cluster. |
