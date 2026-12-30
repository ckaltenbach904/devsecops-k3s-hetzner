#!/usr/bin/env bash
# Creates the namespace, the least-privilege accounts and the "runner" Linux user
# with a kubeconfig that can ONLY deploy into the shoppro namespace. Run as root.
set -euo pipefail
cd "$(dirname "$0")/.."
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/rbac.yaml
id runner >/dev/null 2>&1 || useradd --create-home --shell /bin/bash runner
TOKEN=""
for i in $(seq 1 30); do
  TOKEN=$(kubectl -n shoppro get secret deployer-token -o jsonpath='{.data.token}' 2>/dev/null | base64 -d || true)
  [ -n "$TOKEN" ] && break
  sleep 2
done
[ -n "$TOKEN" ] || { echo "ERROR: deployer token not created"; exit 1; }
CA=$(kubectl config view --raw -o jsonpath='{.clusters[0].cluster.certificate-authority-data}')
install -d -m 700 -o runner -g runner /home/runner/.kube
umask 077
cat > /home/runner/.kube/deployer.yaml <<KCFG
apiVersion: v1
kind: Config
clusters:
  - name: k3s
    cluster:
      server: https://127.0.0.1:6443
      certificate-authority-data: ${CA}
users:
  - name: deployer
    user:
      token: ${TOKEN}
contexts:
  - name: deployer
    context:
      cluster: k3s
      user: deployer
      namespace: shoppro
current-context: deployer
KCFG
chown runner:runner /home/runner/.kube/deployer.yaml
RUN="sudo -u runner env KUBECONFIG=/home/runner/.kube/deployer.yaml kubectl"
echo "--- Permission check for the deployer account ---"
echo -n "create deployments in shoppro: "; $RUN auth can-i create deployments -n shoppro || true
echo -n "read secrets in shoppro:       "; $RUN auth can-i get secrets -n shoppro || true
echo -n "anything in kube-system:       "; $RUN auth can-i '*' '*' -n kube-system || true
echo "Done."
