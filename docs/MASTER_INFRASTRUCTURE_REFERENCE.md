# FramGO Master Infrastructure, Kubernetes & CI/CD Reference

> **Single-Source-of-Truth Reference for DevOps & SRE**
> Every microservice, replica count, CPU/memory limit, health probe, secret key, Kubernetes manifest, GitHub Actions workflow, and AWS service is documented here with exact values so any engineer can diagnose and recover the system from this single file.

---

## Table of Contents
1. [System Overview & Architecture](#1-system-overview--architecture)
2. [Microservices Matrix (Ports, Replicas, CPU/Memory, HPA, Probes)](#2-microservices-matrix-ports-replicas-cpumemory-hpa-probes)
3. [Complete File-by-File Kubernetes Reference (`k8s/`)](#3-complete-file-by-file-kubernetes-reference-k8s)
4. [Environment Configuration, Secrets & ConfigMaps](#4-environment-configuration-secrets--configmaps)
5. [Complete File-by-File GitHub Actions Reference (`.github/workflows/`)](#5-complete-file-by-file-github-actions-reference-githubworkflows)
6. [GitHub Actions Secrets & Variables Checklist](#6-github-actions-secrets--variables-checklist)
7. [AWS Infrastructure Stack (WAF to RDS inside VPC)](#7-aws-infrastructure-stack-waf-to-rds-inside-vpc)
8. [Incident Troubleshooting & Recovery Playbook](#8-incident-troubleshooting--recovery-playbook)

---

## 1. System Overview & Architecture

- **Frontend**: React + Vite + TypeScript SPA (`client side ecommerce web app/client/`), built to `dist/`, hosted on **3 Amazon S3 buckets** behind **3 Amazon CloudFront distributions** + **AWS WAF** (`dev`, `qa`, `prod`).
- **Backend**: 6 Node.js (`node:22-alpine`) microservices (`server/`) running on **1 Amazon EKS cluster**, isolated into **3 Kubernetes Namespaces** (`dev`, `qa`, `prod`), deployed via **Argo CD (GitOps)** from Kustomize overlays (`k8s/overlays/{dev,qa,prod}`).
- **Ingress**: Only `api-gateway` is exposed externally via **AWS Load Balancer Controller (ALB Ingress)**. All other 5 services are internal `ClusterIP` services.
- **Database**: **Amazon RDS PostgreSQL** (external to EKS, inside Private DB Subnets), 5 databases per environment (`kinetic_auth`, `kinetic_catalog`, `kinetic_cart`, `kinetic_order`, `kinetic_payment`).
- **Secrets**: **AWS Secrets Manager** synced into Kubernetes Secrets by **External Secrets Operator (ESO)** using **IRSA**.

```mermaid
flowchart LR
    User["End Users"] --> WAF_CF["AWS WAF (CloudFront)"] --> CF["CloudFront (dev / qa / prod)"] --> S3["S3 Buckets (dev / qa / prod)"]
    User --> WAF_ALB["AWS WAF (Regional)"] --> ALB["AWS ALB Ingress"]

    subgraph EKS["Single EKS Cluster (Private App Subnets)"]
        subgraph NS["Namespaces: dev | qa | prod"]
            GW["api-gateway :4000"]
            AUTH["auth-service :4001"]
            CAT["catalog-service :4002"]
            CART["cart-service :4003"]
            ORD["order-service :4004"]
            PAY["payment-service :4005"]
        end
        ESO["External Secrets Operator"]
        ARGO["Argo CD"]
    end

    ALB --> GW
    GW --> AUTH & CAT & CART & ORD & PAY
    AUTH & CAT & CART & ORD & PAY --> RDS["Amazon RDS PostgreSQL :5432 (Private DB Subnets)"]
    ESO --> SM["AWS Secrets Manager"]
    ARGO -. "Watches k8s/overlays/{dev,qa,prod}" .-> EKS
```

---

## 2. Microservices Matrix (Ports, Replicas, CPU/Memory, HPA, Probes)

### 2.1 Service Ports, Databases & Replicas

| Service | Container Port | Service Type | Database (`DB_NAME`) | Dev Replicas | QA Replicas | Prod Base Replicas | Prod HPA (Min / Max / CPU Target) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `api-gateway` | `4000` | `ClusterIP` (+ ALB Ingress) | None | `1` | `1` | `3` | `3` / `10` / `70%` |
| `auth-service` | `4001` | `ClusterIP` | `kinetic_auth` | `1` | `1` | `2` | `2` / `6` / `70%` |
| `catalog-service` | `4002` | `ClusterIP` | `kinetic_catalog` | `1` | `1` | `2` | `2` / `6` / `70%` |
| `cart-service` | `4003` | `ClusterIP` | `kinetic_cart` | `1` | `1` | `2` | `2` / `6` / `70%` |
| `order-service` | `4004` | `ClusterIP` | `kinetic_order` | `1` | `1` | `2` | `2` / `6` / `70%` |
| `payment-service` | `4005` | `ClusterIP` | `kinetic_payment` | `1` | `1` | `2` | `2` / `6` / `70%` |

### 2.2 CPU & Memory Requests / Limits

| Service | Dev & QA (`base`) Requests | Dev & QA (`base`) Limits | Prod Requests | Prod Limits |
| :--- | :--- | :--- | :--- | :--- |
| `api-gateway` | `100m` CPU / `128Mi` RAM | `300m` CPU / `256Mi` RAM | `250m` CPU / `256Mi` RAM | `500m` CPU / `512Mi` RAM |
| `auth-service` | `100m` CPU / `128Mi` RAM | `250m` CPU / `256Mi` RAM | `200m` CPU / `256Mi` RAM | `500m` CPU / `512Mi` RAM |
| `catalog-service` | `100m` CPU / `128Mi` RAM | `250m` CPU / `256Mi` RAM | `200m` CPU / `256Mi` RAM | `500m` CPU / `512Mi` RAM |
| `cart-service` | `100m` CPU / `128Mi` RAM | `250m` CPU / `256Mi` RAM | `200m` CPU / `256Mi` RAM | `500m` CPU / `512Mi` RAM |
| `order-service` | `100m` CPU / `128Mi` RAM | `250m` CPU / `256Mi` RAM | `200m` CPU / `256Mi` RAM | `500m` CPU / `512Mi` RAM |
| `payment-service` | `100m` CPU / `128Mi` RAM | `250m` CPU / `256Mi` RAM | `200m` CPU / `256Mi` RAM | `500m` CPU / `512Mi` RAM |

### 2.3 Health Probes & Pod Security Standards (All 6 Services)

- **Liveness Probe**: `HTTP GET /healthz` on port `http` — `initialDelaySeconds: 15`, `periodSeconds: 20`, `timeoutSeconds: 3`, `failureThreshold: 3`.
- **Readiness Probe**: `HTTP GET /readyz` on port `http` — `initialDelaySeconds: 10`, `periodSeconds: 10`, `timeoutSeconds: 3`, `failureThreshold: 3`.
  - `api-gateway` `/readyz` checks `/healthz` on all 5 downstream microservices (returns `503` if any is unreachable).
  - Each domain service `/readyz` checks its PostgreSQL connection.
- **Pod `securityContext`**: `runAsNonRoot: true`, `runAsUser: 1000`, `runAsGroup: 1000`, `fsGroup: 1000`, `seccompProfile.type: RuntimeDefault` (matches `USER node` in `Dockerfile`).
- **Container `securityContext`**: `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`, `capabilities.drop: ["ALL"]`, with an `emptyDir` volume mounted at `/tmp`.
- **Deployment `revisionHistoryLimit`**: `5` (keeps last 5 ReplicaSets for rollbacks).

---

## 3. Complete File-by-File Kubernetes Reference (`k8s/`)

### 3.1 Base Manifests (`k8s/base/`)

| File | Purpose |
| :--- | :--- |
| [k8s/base/kustomization.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/base/kustomization.yaml) | Aggregates all 6 service Deployments/Services, `api-gateway` Ingress, and External Secrets resources. |
| [k8s/base/api-gateway/deployment.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/base/api-gateway/deployment.yaml) | Deploys `api-gateway` on port `4000`; injects `NODE_ENV`, `CORS_ORIGIN`, and all 5 `*_SERVICE_URL` env vars from `framgo-config`. |
| [k8s/base/api-gateway/service.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/base/api-gateway/service.yaml) | `ClusterIP` Service exposing port `4000` (`http`) for the ALB Ingress target. |
| [k8s/base/api-gateway/ingress.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/base/api-gateway/ingress.yaml) | `networking.k8s.io/v1` Ingress (`ingressClassName: alb`), internet-facing IP mode, `/healthz` healthcheck, HTTP→HTTPS (`443`) redirect, ACM cert annotation. |
| [k8s/base/auth-service/deployment.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/base/auth-service/deployment.yaml) | Deploys `auth-service` on port `4001`; connects to `AUTH_DB_HOST` / `kinetic_auth`; reads `framgo-db-secrets` and `framgo-jwt-secrets` (`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`). |
| [k8s/base/auth-service/service.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/base/auth-service/service.yaml) | Internal `ClusterIP` Service on port `4001`. |
| [k8s/base/catalog-service/deployment.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/base/catalog-service/deployment.yaml) | Deploys `catalog-service` on port `4002`; connects to `CATALOG_DB_HOST` / `kinetic_catalog`; reads `framgo-db-secrets` and `JWT_ACCESS_SECRET`. |
| [k8s/base/catalog-service/service.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/base/catalog-service/service.yaml) | Internal `ClusterIP` Service on port `4002`. |
| [k8s/base/cart-service/deployment.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/base/cart-service/deployment.yaml) | Deploys `cart-service` on port `4003`; connects to `CART_DB_HOST` / `kinetic_cart`; reads `framgo-db-secrets` and `JWT_ACCESS_SECRET`. |
| [k8s/base/cart-service/service.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/base/cart-service/service.yaml) | Internal `ClusterIP` Service on port `4003`. |
| [k8s/base/order-service/deployment.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/base/order-service/deployment.yaml) | Deploys `order-service` on port `4004`; connects to `ORDER_DB_HOST` / `kinetic_order`; reads `framgo-db-secrets` and `JWT_ACCESS_SECRET`. |
| [k8s/base/order-service/service.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/base/order-service/service.yaml) | Internal `ClusterIP` Service on port `4004`. |
| [k8s/base/payment-service/deployment.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/base/payment-service/deployment.yaml) | Deploys `payment-service` on port `4005`; connects to `PAYMENT_DB_HOST` / `kinetic_payment`; reads `framgo-db-secrets`, `JWT_ACCESS_SECRET`, and `framgo-payment-secrets` (`PAYMENT_WEBHOOK_SECRET`). |
| [k8s/base/payment-service/service.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/base/payment-service/service.yaml) | Internal `ClusterIP` Service on port `4005`. |
| [k8s/base/external-secrets/secret-store.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/base/external-secrets/secret-store.yaml) | Creates `ServiceAccount` `framgo-eso-sa` (with IRSA annotation `framgo-eso-secrets-role`) and `SecretStore` `aws-secrets-manager`. |
| [k8s/base/external-secrets/external-secrets.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/base/external-secrets/external-secrets.yaml) | Defines 3 `ExternalSecret` objects (`framgo-db-secrets`, `framgo-jwt-secrets`, `framgo-payment-secrets`) with `refreshInterval: 1h`. |

### 3.2 Environment Overlays (`k8s/overlays/{dev,qa,prod}/`)

| Environment | Overlay Files | What It Configures |
| :--- | :--- | :--- |
| **Dev** | [kustomization.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/overlays/dev/kustomization.yaml), [namespace.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/overlays/dev/namespace.yaml), [ingress-patch.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/overlays/dev/ingress-patch.yaml), [replicas-patch.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/overlays/dev/replicas-patch.yaml), [external-secrets-patch.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/overlays/dev/external-secrets-patch.yaml) | Namespace `dev`; `1` replica per service; ALB group `framgo-dev`; host `api-dev.example.com`; `CORS_ORIGIN=https://dev.example.com`; Secrets Manager `framgo/dev/*`; ECR tag `dev-<sha>`. |
| **QA** | [kustomization.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/overlays/qa/kustomization.yaml), [namespace.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/overlays/qa/namespace.yaml), [ingress-patch.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/overlays/qa/ingress-patch.yaml), [replicas-patch.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/overlays/qa/replicas-patch.yaml), [external-secrets-patch.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/overlays/qa/external-secrets-patch.yaml) | Namespace `qa`; `1` replica per service; ALB group `framgo-qa`; host `api-qa.example.com`; `CORS_ORIGIN=https://qa.example.com`; Secrets Manager `framgo/qa/*`; ECR tag `qa-<sha>`. |
| **Prod** | [kustomization.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/overlays/prod/kustomization.yaml), [namespace.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/overlays/prod/namespace.yaml), [ingress-patch.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/overlays/prod/ingress-patch.yaml), [replicas-patch.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/overlays/prod/replicas-patch.yaml), [external-secrets-patch.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/overlays/prod/external-secrets-patch.yaml), [hpa.yaml](file:///c:/Users/morep/OneDrive/Documents/framGO/k8s/overlays/prod/hpa.yaml) | Namespace `prod`; `3` replicas (`api-gateway`) / `2` replicas (backend); higher CPU/RAM limits; 6 CPU HPAs; ALB group `framgo-prod`; host `api.example.com`; `CORS_ORIGIN=https://www.example.com`; Secrets Manager `framgo/prod/*`; ECR tag `prod-<sha>`. |

---

## 4. Environment Configuration, Secrets & ConfigMaps

### 4.1 `framgo-config` ConfigMap Keys (Generated via `configMapGenerator`)
Because `configMapGenerator` appends a content hash to the ConfigMap name, editing any key in `kustomization.yaml` automatically triggers a rolling pod restart:
- `NODE_ENV=production`
- `CORS_ORIGIN` (`https://dev.example.com` | `https://qa.example.com` | `https://www.example.com`)
- `DB_PORT=5432`
- `AUTH_DB_HOST`, `CATALOG_DB_HOST`, `CART_DB_HOST`, `ORDER_DB_HOST`, `PAYMENT_DB_HOST`
- `AUTH_SERVICE_URL=http://auth-service:4001`
- `CATALOG_SERVICE_URL=http://catalog-service:4002`
- `CART_SERVICE_URL=http://cart-service:4003`
- `ORDER_SERVICE_URL=http://order-service:4004`
- `PAYMENT_SERVICE_URL=http://payment-service:4005`

### 4.2 AWS Secrets Manager → Kubernetes Secrets Mapping (via ESO)

| AWS Secrets Manager Path (`<env>` = `dev`, `qa`, `prod`) | JSON Keys | Target K8s Secret Name | Used By |
| :--- | :--- | :--- | :--- |
| `framgo/<env>/db` | `DB_USER`, `DB_PASSWORD` | `framgo-db-secrets` | `auth`, `catalog`, `cart`, `order`, `payment` |
| `framgo/<env>/jwt` | `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | `framgo-jwt-secrets` | `auth` (both), `catalog`/`cart`/`order`/`payment` (access) |
| `framgo/<env>/payment` | `PAYMENT_WEBHOOK_SECRET` | `framgo-payment-secrets` | `payment-service` |

---

## 5. Complete File-by-File GitHub Actions Reference (`.github/workflows/`)

### 5.1 Frontend Workflows (S3 + CloudFront)

| Workflow File | Branch | Path Filter | Concurrency Group | What It Does |
| :--- | :--- | :--- | :--- | :--- |
| [frontend-deploy.yml](file:///c:/Users/morep/OneDrive/Documents/framGO/.github/workflows/frontend-deploy.yml) | `main` | `client side ecommerce web app/client/**` | `frontend-deploy-${{ github.ref }}` | Node 20 → `npm ci` → `npm test` → `npm run build` → OIDC AWS auth → `aws s3 sync dist/` (assets `max-age=31536000, immutable`, `index.html` `no-cache`) → CloudFront invalidation (`/*`). |
| [frontend-deploy-dev.yml](file:///c:/Users/morep/OneDrive/Documents/framGO/.github/workflows/frontend-deploy-dev.yml) | `dev` | `client side ecommerce web app/client/**` | `frontend-deploy-dev-${{ github.ref }}` | Same pipeline targeting `DEV_*` S3 bucket & CloudFront distribution. |
| [frontend-deploy-qa.yml](file:///c:/Users/morep/OneDrive/Documents/framGO/.github/workflows/frontend-deploy-qa.yml) | `qa` | `client side ecommerce web app/client/**` | `frontend-deploy-qa-${{ github.ref }}` | Same pipeline targeting `QA_*` S3 bucket & CloudFront distribution. |

### 5.2 Backend Workflows (ECR Build/Push + Argo CD GitOps)

| Workflow File | Branch | Path Filter | Concurrency Group | What It Does |
| :--- | :--- | :--- | :--- | :--- |
| [backend-deploy.yml](file:///c:/Users/morep/OneDrive/Documents/framGO/.github/workflows/backend-deploy.yml) | `main` | `server/**` | `backend-deploy-prod-${{ github.ref }}` | 1. `detect-changes` (`dorny/paths-filter@v3`) checks which of the 6 `server/<service>/**` folders changed.<br>2. `build-and-push` builds & pushes changed images to ECR with tags `prod-<sha>` and `prod-latest` using GHA cache.<br>3. `update-gitops` runs `kustomize edit set image` in `k8s/overlays/prod` and pushes a `[skip ci]` commit for Argo CD. |
| [backend-deploy-dev.yml](file:///c:/Users/morep/OneDrive/Documents/framGO/.github/workflows/backend-deploy-dev.yml) | `dev` | `server/**` | `backend-deploy-dev-${{ github.ref }}` | Same pipeline pushing `dev-<sha>` / `dev-latest` and updating `k8s/overlays/dev`. |
| [backend-deploy-qa.yml](file:///c:/Users/morep/OneDrive/Documents/framGO/.github/workflows/backend-deploy-qa.yml) | `qa` | `server/**` | `backend-deploy-qa-${{ github.ref }}` | Same pipeline pushing `qa-<sha>` / `qa-latest` and updating `k8s/overlays/qa`. |

---

## 6. GitHub Actions Secrets & Variables Checklist

Configure in **GitHub Repository → Settings → Secrets and variables → Actions**:

| Type | Prod (`main`) | Dev (`dev`) | QA (`qa`) |
| :--- | :--- | :--- | :--- |
| **Secret** | `PROD_AWS_ROLE_ARN` | `DEV_AWS_ROLE_ARN` | `QA_AWS_ROLE_ARN` |
| **Secret** | `PROD_S3_BUCKET_NAME` | `DEV_S3_BUCKET_NAME` | `QA_S3_BUCKET_NAME` |
| **Secret** | `PROD_CLOUDFRONT_DISTRIBUTION_ID` | `DEV_CLOUDFRONT_DISTRIBUTION_ID` | `QA_CLOUDFRONT_DISTRIBUTION_ID` |
| **Variable** | `PROD_AWS_REGION` | `DEV_AWS_REGION` | `QA_AWS_REGION` |

> **Note**: No separate ECR secret is needed — `aws-actions/amazon-ecr-login@v2` uses the OIDC credentials from `*_AWS_ROLE_ARN`.

---

## 7. AWS Infrastructure Stack (WAF to RDS inside VPC)

1. **VPC (`10.0.0.0/16`, 2 AZs)**:
   - 2 Public Subnets (NAT Gateway + ALB, tagged `kubernetes.io/role/elb = 1`).
   - 2 Private App Subnets (EKS Worker Nodes, tagged `kubernetes.io/role/internal-elb = 1`).
   - 2 Private DB Subnets (RDS PostgreSQL, no internet route).
2. **Route 53 + ACM + AWS WAF**:
   - `us-east-1` ACM cert + CloudFront WAF Web ACL attached to 3 CloudFront distributions (`dev`, `qa`, `prod`).
   - Regional ACM cert + Regional WAF Web ACL attached to the EKS ALB.
3. **S3 + CloudFront**: 3 private S3 buckets with **Origin Access Control (OAC)** and SPA `403`/`404` → `/index.html` (`200`) error responses.
4. **Amazon ECR**: **6 repositories** (`framgo/{api-gateway,auth-service,catalog-service,cart-service,order-service,payment-service}`), shared across environments via `<env>-<sha>` tags.
5. **EKS Cluster & Add-ons**:
   - **AWS Load Balancer Controller** (IRSA)
   - **External Secrets Operator** (IRSA `framgo-eso-secrets-role`)
   - **Metrics Server** (required for `prod` HPAs)
   - **Argo CD** (3 Applications watching `k8s/overlays/{dev,qa,prod}` on branches `dev`, `qa`, `main`)
6. **AWS Secrets Manager + RDS PostgreSQL**: 3 secrets per env (`framgo/<env>/{db,jwt,payment}`), RDS Security Group allowing TCP `5432` **only** from the EKS Worker Node Security Group.

---

## 8. Incident Troubleshooting & Recovery Playbook

| Symptom / Failure | Exact Commands to Diagnose | Root Cause & Fix |
| :--- | :--- | :--- |
| **Pod stuck in `CreateContainerConfigError`** | `kubectl describe pod <pod> -n <env>`<br>`kubectl get externalsecrets -n <env>`<br>`kubectl describe externalsecret framgo-db-secrets -n <env>` | ESO failed to sync from AWS Secrets Manager. Verify `framgo/<env>/{db,jwt,payment}` exist in Secrets Manager and `framgo-eso-sa` IRSA role trust policy allows `system:serviceaccount:<env>:framgo-eso-sa`. |
| **Pod failing `readinessProbe` (`/readyz`)** | `kubectl logs <pod> -n <env>`<br>`kubectl get configmap -n <env>` | 1. For domain services: RDS Security Group blocks port `5432`, wrong `*_DB_HOST`, or wrong DB credentials.<br>2. For `api-gateway`: One of the 5 backend services is not ready on `/healthz`. |
| **Pod `CrashLoopBackOff` / `OOMKilled`** | `kubectl describe pod <pod> -n <env>`<br>`kubectl logs <pod> -n <env> --previous` | Memory limit (`256Mi` dev/qa, `512Mi` prod) exceeded or missing required env var. Check `Last State: Terminated (Reason: OOMKilled)` and bump limits in `replicas-patch.yaml` (prod) or `base/*/deployment.yaml`. |
| **ALB not created / `502 Bad Gateway`** | `kubectl describe ingress api-gateway-ingress -n <env>`<br>`kubectl logs -n kube-system -l app.kubernetes.io/name=aws-load-balancer-controller` | Missing subnet tags (`kubernetes.io/role/elb=1`), invalid `certificate-arn` in `ingress.yaml`, or `api-gateway` pods failing `/healthz`. |
| **Argo CD `OutOfSync` or not deploying new image** | Check Argo CD UI/CLI (`argocd app get framgo-<env>`) and `git log -n 5` on branch | Verify `update-gitops` job in `.github/workflows/backend-deploy*.yml` pushed `[skip ci]` to `k8s/overlays/<env>/kustomization.yaml` and image exists in ECR. |
| **Prod HPA shows `<unknown>` CPU** | `kubectl get hpa -n prod`<br>`kubectl top pods -n prod` | `metrics-server` is missing or unhealthy in `kube-system`. |
| **Emergency Rollback (Backend)** | `kubectl rollout undo deployment/<service> -n <env>` (temporary) or `git revert <gitops-commit>` (permanent with Argo CD) | Always revert the GitOps commit in Git so Argo CD does not re-apply the broken tag on its next sync. |
| **Emergency Rollback (Frontend)** | Re-run the previous green workflow in GitHub Actions on the target branch (`main`/`dev`/`qa`) | Syncs previous `dist/` to S3 and invalidates CloudFront (`/*`). |
