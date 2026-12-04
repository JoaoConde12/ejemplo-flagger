#!/usr/bin/env bash
# Uso:
#   ./demo.sh promote   -> publica v2 (sana): Flagger analiza y la promueve sola
#   ./demo.sh rollback  -> publica v3 (con bug, HTTP 500): Flagger detecta el error y revierte solo
#   ./demo.sh watch     -> estado del canary en vivo
#   ./demo.sh logs      -> eventos de Flagger
#   ./demo.sh open      -> URL para abrir la app en el navegador
set -euo pipefail
NS=flagger-demo
case "${1:-}" in
  promote)  kubectl -n $NS set image deployment/simulador simulador=simulador-web:v2 ;;
  rollback) kubectl -n $NS set image deployment/simulador simulador=simulador-web:v3 ;;
  watch)    watch -n 2 "kubectl -n $NS get canary simulador; echo; kubectl -n $NS get deploy -o wide | awk '{print \$1, \$2, \$7}' | column -t" ;;
  logs)     kubectl -n ingress-nginx logs deploy/flagger -f | grep --line-buffered -oE '"msg":"[^"]*"' | sed -u 's/"msg":"//; s/"$//' ;;
  open)     echo "Agrega a /etc/hosts:  $(minikube ip)  simulador.local"
            echo "Abre: http://simulador.local:$(kubectl -n ingress-nginx get svc ingress-nginx-controller -o jsonpath='{.spec.ports[0].nodePort}')" ;;
  *)        echo "Uso: $0 {promote|rollback|watch|logs|open}"; exit 1 ;;
esac
