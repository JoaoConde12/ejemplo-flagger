# Flagger: ejemplo de Canary con promoción y rollback automáticos

Ejemplo práctico para la exposición de **Flagger** (Procesos de Software, UDLA). Flagger es un operador de Kubernetes del ecosistema Flux (CNCF) que **automatiza la entrega progresiva**. Detecta una versión nueva, le manda tráfico de a poco, mide métricas en Prometheus y decide **promover o revertir sin intervención humana**.

La aplicación desplegada es el **simulador web del Taller de Apache Camel** (Astro + nginx):

| Imagen | Comportamiento | Resultado esperado |
|---|---|---|
| `simulador-web:v1` | versión inicial | estable |
| `simulador-web:v2` | versión nueva sana | Flagger **la promueve sola** |
| `simulador-web:v3` | versión con bug (HTTP 500) | Flagger **la revierte sola** |

## Arquitectura

```
usuarios ──> NGINX Ingress ──┬──> simulador-primary (estable)        <- creado por Flagger
                             └──> simulador-canary  (versión nueva)  <- peso 20 % -> 40 % -> 60 %
                    │
              métricas NGINX ──> Prometheus ──> Flagger (decide avanzar / promover / revertir)
                                                   │
                                     flagger-loadtester (prueba de aceptación + carga)
```

Solo se escribe un `Deployment`, un `Ingress` y el recurso **`Canary`**. A partir de ellos Flagger genera `simulador-primary`, los Services `simulador`, `simulador-primary` y `simulador-canary`, y el Ingress `simulador-canary`.

## Archivos

```
app/                 código del simulador + Dockerfile (v1/v2/v3 por build-args)
k8s/00-namespace.yaml
k8s/01-deployment.yaml   Deployment que Flagger vigila
k8s/02-ingress.yaml      Ingress NGINX (host simulador.local)
k8s/03-canary.yaml       recurso Canary: pasos, métricas y webhooks
setup.sh                 instala todo en Minikube
demo.sh                  promote | rollback | watch | logs | open
trafico.sh               mide qué versión responde por el Ingress
capturas/                evidencias de una ejecución real
```

## El recurso Canary

```yaml
analysis:
  interval: 15s        # evalúa cada 15 s
  threshold: 3         # 3 chequeos fallidos -> rollback
  stepWeight: 20       # 20 % -> 40 % -> 60 %
  maxWeight: 60        # al superar el 60 % con éxito, promueve
  metrics:
    - name: request-success-rate   # >= 99 % de respuestas sin 5xx
      thresholdRange: { min: 99 }
    - name: request-duration       # p99 <= 500 ms
      thresholdRange: { max: 500 }
  webhooks:
    - name: prueba-aceptacion      # pre-rollout: curl /healthz al canary
    - name: generador-carga        # hey: genera tráfico para tener métricas
```

## Ejecución

```bash
./setup.sh                      # Minikube + NGINX Ingress + Flagger + Prometheus + loadtester + app
kubectl -n flagger-demo get canary   # STATUS: Initialized

# En otra terminal
./demo.sh watch

# 1) Versión sana: promoción automática
./demo.sh promote
# 2) Versión con bug: rollback automático
./demo.sh rollback
```

## Resultados obtenidos

### Promoción de v2 (≈ 1 min 46 s)

```
01:31:13  Progressing   0
01:31:29  Progressing   20
01:32:01  Progressing   40      <- tráfico medido: v1 72 % / v2 28 %
01:32:11  Progressing   60
01:32:27  Promoting     60
01:32:43  Finalising    0
01:32:59  Succeeded     0       <- simulador-primary ya corre v2
```

La cifra medida al 40 % queda por debajo del peso nominal porque NGINX decide al azar en cada petición y el cambio de peso tarda unos segundos en aplicarse.

Eventos de Flagger: `New revision detected` → `Pre-rollout check prueba-aceptacion passed` → `Advance canary weight 20/40/60` → `Copying template spec to simulador-primary` → `Promotion completed!`

### Rollback de v3 (≈ 1 min 14 s)

```
01:33:26  Progressing   0
01:33:42  Progressing   20      <- tráfico medido: v2 77 % / ERROR-500 23 %
01:33:59  Progressing   20      <- "success rate 0.00% < 99%": no avanza
01:34:23  Progressing   20
01:34:40  Failed        0       <- rollback: todo el tráfico vuelve a v2
```

Eventos: `Halt advancement success rate 0.00% < 99%` → `Rolling back: failed checks threshold reached 3` → `Canary failed! Scaling down`.

Solo una fracción de las peticiones (≈20 %) vio el error, y durante poco más de un minuto. Nadie tuvo que ejecutar ningún comando para revertir.

## Flagger frente a Argo Rollouts

| | Flagger | Argo Rollouts |
|---|---|---|
| Recurso que se escribe | `Deployment` normal + `Canary` | `Rollout` (reemplaza al Deployment) |
| Decisión de avanzar o revertir | automática por métricas | manual (`promote` / `abort`) o con `AnalysisTemplate` |
| Ecosistema | Flux / GitOps | Argo CD |
| Estrategias | Canary, A/B testing, Blue/Green, mirroring | Canary, Blue/Green |
| Interfaz | eventos, alertas (Slack, Teams), Grafana | plugin kubectl + dashboard web |

## Limpieza

```bash
kubectl delete ns flagger-demo
helm -n ingress-nginx uninstall flagger ingress-nginx
```
