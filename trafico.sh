#!/usr/bin/env bash
# Envía N peticiones por el Ingress y cuenta qué versión respondió.
N=${1:-50}
PORT=$(kubectl -n ingress-nginx get svc ingress-nginx-controller -o jsonpath='{.spec.ports[0].nodePort}')
URL="http://$(minikube ip):$PORT/version.json"
echo "Enviando $N peticiones a $URL (Host: simulador.local)"
for i in $(seq 1 "$N"); do
  out=$(curl -s -H 'Host: simulador.local' -w ' %{http_code}' "$URL"); code=${out##* }
  if [ "$code" = "200" ]; then echo "$out" | grep -o '"v[0-9]*"' | tr -d '"'; else echo "ERROR-$code"; fi
done | sort | uniq -c | awk -v n="$N" '{printf "  %-10s %3d peticiones (%3.0f %%)\n", $2, $1, $1*100/n}'
