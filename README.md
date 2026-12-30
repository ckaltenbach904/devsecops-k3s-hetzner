# Secure CI/CD Pipeline – DevSecOps for a Kubernetes Microservice

Course-end project (DevSecOps), implemented on **Hetzner Cloud with k3s**.
The ShopPro Online Node.js microservice is tested, scanned, deployed with least privilege and penetration-tested by a GitHub Actions pipeline.

> 🔒 **Security note:** no IP addresses, tokens or keys are stored in this repository, its logs or its reports. Secrets live only in GitHub Actions secrets; the ZAP report replaces the server address with `SERVER-IP`.

![pipeline](https://github.com/ckaltenbach904/devsecops-k3s-hetzner/actions/workflows/devsecops.yml/badge.svg)

## Pipeline

```
git push ─► 1 Tests (functional + security) ─► 3 Docker build ─► Trivy gate ─► GHCR
          ─► 2 Snyk SAST / SCA / IaC ─► GitHub issue
            3 ─► 4 Deploy to k3s (self-hosted runner, least-privilege account) ─► smoke tests
                 ─► 5 OWASP ZAP penetration scan ─► GitHub issue
daily:   Trivy re-scan of the published image and the manifests ─► GitHub issue
```

| Job | What it does |
|-----|--------------|
| 1 Tests | 4 functional + 4 security tests (headers, no X-Powered-By, SQL-injection input rejected, no stack traces) |
| 2 Snyk | Snyk Code (SAST), Snyk Open Source (SCA), Snyk IaC – report as a GitHub issue |
| 3 Build / Trivy / GHCR | Multi-stage non-root image; Trivy report + gate on fixable CRITICAL CVEs; push only if clean |
| 4 Deploy | Runs on a self-hosted runner on the server – the Kubernetes API is never exposed to the internet |
| 5 ZAP | Baseline penetration scan of the live shop; report as a GitHub issue |

## AWS requirement → Hetzner implementation

| Requirement | Implementation |
|-------------|----------------|
| EKS | k3s (single node, CX23, Ubuntu 26.04) |
| VPC / subnets | Hetzner private network `10.20.0.0/16`, subnet `10.20.1.0/24` |
| Security groups | Hetzner Cloud Firewall: SSH only from the admin IP, HTTP 80 public |
| IRSA | Kubernetes RBAC: app account with no rights and no token; deployer limited to namespace `shoppro` |
| ECR | GitHub Container Registry (`ghcr.io/ckaltenbach904/shoppro-app`) |
| Inspector / Security Hub | Trivy in the pipeline + daily scheduled report |
| CloudTrail | Kubernetes API audit log |
| Alerts | Falco runtime detection + GitHub issue e-mails |
| Pod Security | Namespace enforces the `restricted` Pod Security Standard |

## Repository structure

```
app/                       Node.js app, tests, Dockerfile
k8s/                       namespace (Pod Security), deployment, service, RBAC
hetzner/                   install-k3s.sh, audit-policy.yaml, setup-deployer.sh, install-falco.sh
.github/workflows/         devsecops.yml (pipeline), security-report.yml (daily report)
docs/project-writeup.pdf   Full writeup with all screenshots
```

## Results

- Pipeline run #2: all 5 jobs successful
- Deployer account: `create deployments` yes · `read secrets` no · `kube-system` no
- Root nginx pod rejected: *violates PodSecurity "restricted:latest"*
- App pod has no Kubernetes API token
- Audit log records every change made by the deployer
- Falco alert: *A shell was spawned in a container with an attached terminal*

📄 **[Project writeup with all screenshots (PDF)](docs/project-writeup.pdf)**

## Tools

Node.js 22 · Express 5 · Docker · GitHub Actions · Snyk · Trivy · OWASP ZAP · GHCR · k3s · Helm · Falco · Hetzner Cloud
