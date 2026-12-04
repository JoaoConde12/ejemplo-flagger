# Etapa 1: compilar el sitio estático con Astro
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG APP_VERSION=v1
ARG APP_COLOR=#1f6feb
ENV PUBLIC_APP_VERSION=$APP_VERSION PUBLIC_APP_COLOR=$APP_COLOR
RUN npm run build

# Etapa 2: servir con nginx
FROM nginx:1.27-alpine
ARG APP_VERSION=v1
ARG BROKEN=false
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY nginx-broken.conf /tmp/nginx-broken.conf
COPY --from=build /app/dist /usr/share/nginx/html
RUN echo "{\"version\":\"$APP_VERSION\"}" > /usr/share/nginx/html/version.json \
 && if [ "$BROKEN" = "true" ]; then cp /tmp/nginx-broken.conf /etc/nginx/conf.d/default.conf; fi
EXPOSE 80
