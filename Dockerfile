FROM node:20-alpine AS frontend
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev
COPY backend/ ./
COPY --from=frontend /app/frontend/dist ./frontend-dist
ENV NODE_ENV=production
ENV PORT=8080
ENV FRONTEND_DIST=/app/frontend-dist
EXPOSE 8080
CMD ["node", "server.js"]
