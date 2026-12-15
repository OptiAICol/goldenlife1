# Imagen de producción (Easypanel). Variable obligatoria: DATABASE_URL. Puerto 3000.
# Al arrancar crea las tablas v1_* si no existen y la cuenta de prueba.
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY servidor.mjs ./
COPY portada ./portada
COPY v1 ./v1
COPY v2 ./v2
RUN addgroup -S app && adduser -S app -G app
USER app
EXPOSE 3000
CMD ["node", "servidor.mjs"]
