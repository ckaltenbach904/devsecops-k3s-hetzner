#!/usr/bin/env bash
# Installs Helm and Falco (runtime threat detection / alerts). Run as root.
set -euo pipefail
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
command -v helm >/dev/null || curl -fsSL https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash
helm repo add falcosecurity https://falcosecurity.github.io/charts >/dev/null 2>&1 || true
helm repo update
helm upgrade --install falco falcosecurity/falco -n falco --create-namespace \
  --set driver.kind=modern_ebpf --set tty=true --wait --timeout 10m
kubectl get pods -n falco
