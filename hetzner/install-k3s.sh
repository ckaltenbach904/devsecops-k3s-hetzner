#!/usr/bin/env bash
# Installs single-node k3s with audit logging and encrypted secrets. Run as root ON THE NEW SERVER.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p /etc/rancher/k3s
cp audit-policy.yaml /etc/rancher/k3s/audit-policy.yaml
curl -sfL https://get.k3s.io | INSTALL_K3S_EXEC="server \
  --disable traefik \
  --write-kubeconfig-mode 600 \
  --secrets-encryption \
  --kube-apiserver-arg=audit-policy-file=/etc/rancher/k3s/audit-policy.yaml \
  --kube-apiserver-arg=audit-log-path=/var/log/k3s-audit.log \
  --kube-apiserver-arg=audit-log-maxage=7 \
  --kube-apiserver-arg=audit-log-maxsize=50" sh -
echo "Waiting for the node to become Ready..."
until kubectl get nodes 2>/dev/null | grep -q " Ready"; do sleep 5; done
kubectl get nodes
echo "k3s installed."
