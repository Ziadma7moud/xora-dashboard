# The Xora staff dashboard, served by nginx. docker-compose.yml in xora-backend builds it.

# Stage 1: build the React app.
FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Vite writes these into the build. /api is on the same address as the page: nginx passes it
# on to the API, so the browser needs no CORS.
ENV VITE_API_MODE=http
ENV VITE_API_URL=/api
RUN npm run build

# Stage 2: only nginx and the built files.
FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80

HEALTHCHECK --interval=10s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
