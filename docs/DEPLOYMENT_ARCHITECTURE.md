# FramGO Deployment Architecture & Strategy

This document explains the end-to-end deployment architecture for **FramGO**, covering both the **Frontend (React/Vite)** and **Backend (Node.js Microservices)** across three isolated environments: **`dev`**, **`qa`**, and **`prod`**.

---

## 1. High-Level Architecture

FramGO uses a **decoupled cloud-native architecture** on AWS:

1. **Frontend**: Static SPA built with Vite + React, hosted on **Amazon S3** and served globally via **Amazon CloudFront** (3 separate S3 buckets + 3 CloudFront distributions + 3 DNS records for `dev`, `qa`, and `prod`).
2. **Backend**: 6 Node.js microservices running on a **single Amazon EKS cluster**, isolated by Kubernetes **Namespaces** (`dev`, `qa`, `prod`), deployed via **Argo CD (GitOps)** from Kustomize overlays, exposed only through `api-gateway` via an **AWS Application Load Balancer (ALB)**, backed by **Amazon RDS (PostgreSQL)** and **AWS Secrets Manager**.

```mermaid

flowchart LR
    User["End Users / Browser"] --> CF["CloudFront CDN (dev / qa / prod)"]
    CF --> S3["S3 Static Bucket (dev / qa / prod)"]
    User --> ALB["AWS ALB Ingress (api-dev / api-qa / api)"]

    subgraph EKS["Single Amazon EKS Cluster"]
        subgraph NS["Namespaces: dev | qa | prod"]
            GW["api-gateway :4000"]
            AUTH["auth-service :4001"]
            CAT["catalog-service :4002"]
            CART["cart-service :4003"]
            ORD["order-service :4004"]
            PAY["payment-service :4005"]
        end
        ESO["External Secrets Operator"]
    end

    ALB --> GW
    GW --> AUTH
    GW --> CAT
    GW --> CART
    GW --> ORD
    GW --> PAY

    AUTH --> RDS["Amazon RDS PostgreSQL (5 DBs per env)"]
    CAT --> RDS
    CART --> RDS
    ORD --> RDS
    PAY --> RDS

    ESO --> SM["AWS Secrets Manager"]

```

---

## 2. Environment Mapping

| Environment | Git Branch | Frontend Hosting | EKS Namespace | Ingress Host | Replicas (GW / Services) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Dev** | `dev` | Dev S3 + CloudFront | `dev` | `api-dev.example.com` | `1` / `1` |
| **QA** | `qa` | QA S3 + CloudFront | `qa` | `api-qa.example.com` | `1` / `1` |
| **Prod** | `main` | Prod S3 + CloudFront | `prod` | `api.example.com` | `3` (HPA 3–10) / `2` (HPA 2–6) |

---

## 3. Why We Made These Architectural Choices

### 3.1 Frontend: S3 + CloudFront + Branch-Based GitHub Actions
- **Why S3 + CloudFront**: Static SPAs do not need compute servers. S3 + CloudFront gives global edge caching, TLS termination, and minimal cost.
- **Why separate cache policies**:
  - Hashed assets (`dist/assets/*`) are synced with `Cache-Control: public, max-age=31536000, immutable` for maximum edge/browser caching.
  - `index.html` is uploaded with `Cache-Control: no-cache, no-store, must-revalidate` so browsers always fetch the latest bundle references after a release.
  - CloudFront invalidation (`/*`) runs at the end of every deploy to clear stale edge cache immediately.
- **Why OIDC instead of static AWS keys**: All frontend workflows use `aws-actions/configure-aws-credentials@v4` with `id-token: write`, eliminating long-lived `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` secrets.
- **Why path-filtered triggers**: Workflows only run when changes land under `client side ecommerce web app/client/**`, preventing unnecessary frontend builds when only backend or docs change.
- **Why environment-prefixed GitHub Secrets**: Each branch workflow reads its own repository-level secrets/variables (`PROD_*`, `DEV_*`, `QA_*`), keeping credentials strictly separated per environment.

### 3.2 Backend: Single EKS Cluster + Namespaces + Kustomize
- **Why one EKS cluster with 3 namespaces**: Running 3 separate EKS clusters triples control-plane cost ($72/month per cluster) and operational overhead. Using `dev`, `qa`, and `prod` namespaces on a single cluster isolates workloads logically while sharing cluster add-ons (ALB Controller, External Secrets Operator, Metrics Server).
- **Why Kustomize (`base` + `overlays`)**:
  - Zero duplication: The 6 microservice `Deployment` and `Service` definitions live once in `k8s/base/`.
  - Environment differences (namespace, replica counts, resource limits, ECR image tags, RDS hosts, Ingress hostnames, Secrets Manager paths, and Prod HPAs) live cleanly in `k8s/overlays/{dev,qa,prod}/`.
  - Built into `kubectl` (`kubectl apply -k`), requiring no extra templating binary like Helm.
- **Why fewer replicas in `dev` and `qa`**: `dev` and `qa` receive low internal/testing traffic, so running `1` replica per service saves EC2 node compute while `prod` runs `3` `api-gateway` replicas and `2` replicas for each backend service with CPU-based `HorizontalPodAutoscaler` (HPA).
- **Why only `api-gateway` has an Ingress**: The 5 domain services (`auth-service`, `catalog-service`, `cart-service`, `order-service`, `payment-service`) are `ClusterIP` services reachable only inside the cluster. Only `api-gateway` is exposed externally through the AWS ALB, enforcing a single entry point.
- **Why Managed RDS PostgreSQL (external to EKS)**: Stateful databases in Kubernetes require careful storage class, backup, and failover management. Amazon RDS provides automated backups, Multi-AZ failover, and patching out of the box.
- **Why External Secrets Operator (ESO) + AWS Secrets Manager**: Kubernetes `Secret` YAML files should never contain real credentials in Git. ESO syncs `DB_USER`, `DB_PASSWORD`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, and `PAYMENT_WEBHOOK_SECRET` directly from AWS Secrets Manager into each namespace using IAM Roles for Service Accounts (IRSA).
- **Why Argo CD + GitOps Image Tagging**:
  - GitHub Actions builds and pushes Docker images to **Amazon ECR** only for the microservices that changed (`dorny/paths-filter@v3` on `server/<service>/**`).
  - After pushing `<env>-<github.sha>` and `<env>-latest` to ECR, the workflow updates the image tag in `k8s/overlays/<env>/kustomization.yaml` and commits with `[skip ci]`.
  - **Argo CD** watches each branch (`dev`, `qa`, `main`) and path (`k8s/overlays/dev`, `k8s/overlays/qa`, `k8s/overlays/prod`) and automatically syncs the updated Kustomize manifests to EKS, keeping Git as the single source of truth without giving GitHub Actions direct `kubectl` cluster access.

---

## 4. CI/CD Workflows Reference

### Frontend Workflows (S3 + CloudFront)

| Workflow File | Trigger Branch | Path Filter | Target |
| :--- | :--- | :--- | :--- |
| [frontend-deploy.yml](file:///c:/Users/morep/OneDrive/Documents/framGO/.github/workflows/frontend-deploy.yml) | `main` | `client side ecommerce web app/client/**` | Prod S3 + CloudFront |
| [frontend-deploy-dev.yml](file:///c:/Users/morep/OneDrive/Documents/framGO/.github/workflows/frontend-deploy-dev.yml) | `dev` | `client side ecommerce web app/client/**` | Dev S3 + CloudFront |
| [frontend-deploy-qa.yml](file:///c:/Users/morep/OneDrive/Documents/framGO/.github/workflows/frontend-deploy-qa.yml) | `qa` | `client side ecommerce web app/client/**` | QA S3 + CloudFront |

### Backend Workflows (ECR Build & Push + Argo CD GitOps)

| Workflow File | Trigger Branch | Path Filter | Target |
| :--- | :--- | :--- | :--- |
| [backend-deploy.yml](file:///c:/Users/morep/OneDrive/Documents/framGO/.github/workflows/backend-deploy.yml) | `main` | `server/<service>/**` | Push to ECR (`prod-<sha>`) + update `k8s/overlays/prod` |
| [backend-deploy-dev.yml](file:///c:/Users/morep/OneDrive/Documents/framGO/.github/workflows/backend-deploy-dev.yml) | `dev` | `server/<service>/**` | Push to ECR (`dev-<sha>`) + update `k8s/overlays/dev` |
| [backend-deploy-qa.yml](file:///c:/Users/morep/OneDrive/Documents/framGO/.github/workflows/backend-deploy-qa.yml) | `qa` | `server/<service>/**` | Push to ECR (`qa-<sha>`) + update `k8s/overlays/qa` |

### Required GitHub Repository Secrets & Variables
- **Prod**: `PROD_AWS_ROLE_ARN` (needs S3/CloudFront + ECR push permissions), `PROD_S3_BUCKET_NAME`, `PROD_CLOUDFRONT_DISTRIBUTION_ID` (Secrets) + `PROD_AWS_REGION` (Variable)
- **Dev**: `DEV_AWS_ROLE_ARN` (needs S3/CloudFront + ECR push permissions), `DEV_S3_BUCKET_NAME`, `DEV_CLOUDFRONT_DISTRIBUTION_ID` (Secrets) + `DEV_AWS_REGION` (Variable)
- **QA**: `QA_AWS_ROLE_ARN` (needs S3/CloudFront + ECR push permissions), `QA_S3_BUCKET_NAME`, `QA_CLOUDFRONT_DISTRIBUTION_ID` (Secrets) + `QA_AWS_REGION` (Variable)
