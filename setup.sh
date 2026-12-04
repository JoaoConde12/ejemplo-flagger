#!/usr/bin/env bash
# Instala NGINX Ingress, Flagger (con Prometheus), el loadtester y la app de ejemplo en Minikube.
set -euo pipefail
cd "$(dirname "$0")"

echo "==> 1. Minikube"
minikube status >/dev/null 2>&1 || minikube start --driver=docker --container-runtime=docker --cpus=3 --memory=4g

echo "==> 2. Imágenes v1 (sana), v2 (sana) y v3 (con bug) dentro de Minikube"
eval "$(minikube docker-env)"
docker build -q -t simulador-web:v1 --build-arg APP_VERSION=v1 --build-arg APP_COLOR='#1f6feb' app/
docker build -q -t simulador-web:v2 --build-arg APP_VERSION=v2 --build-arg APP_COLOR='#2da44e' app/
docker build -q -t simulador-web:v3 --build-arg APP_VERSION=v3 --build-arg APP_COLOR='#cf222e' --build-arg BROKEN=true app/

echo "==> 3. NGINX Ingress con métricas para Prometheus"
helm repo add ingress-nginx https://kubernetes.github.io/ingress-nginx >/dev/null
helm repo add flagger https://flagger.app >/dev/null
helm repo update >/dev/null
helm upgrade -i ingress-nginx ingress-nginx/ingress-nginx \
  --namespace ingress-nginx --create-namespace \
  --set controller.metrics.enabled=true \
  --set controller.podAnnotations."prometheus\.io/scrape"=true \
  --set controller.podAnnotations."prometheus\.io/port"=10254

echo "==> 4. Flagger con su propio Prometheus"
helm upgrade -i flagger flagger/flagger \
  --namespace ingress-nginx \
  --set prometheus.install=true \
  --set meshProvider=nginx

echo "==> 5. App de ejemplo y loadtester"
kubectl apply -f k8s/00-namespace.yaml
helm upgrade -i flagger-loadtester flagger/loadtester --namespace flagger-demo
kubectl -n ingress-nginx rollout status deploy/ingress-nginx-controller --timeout=180s
kubectl -n ingress-nginx rollout status deploy/flagger --timeout=180s
kubectl apply -f k8s/01-deployment.yaml -f k8s/02-ingress.yaml
kubectl -n flagger-demo rollout status deploy/simulador --timeout=180s

echo "==> 6. Recurso Canary"
kubectl apply -f k8s/03-canary.yaml
echo "Listo. En ~30 s: kubectl -n flagger-demo get canary  (debe decir Initialized)"
