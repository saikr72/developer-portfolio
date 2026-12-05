FROM node:24.18.0-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY index.html tsconfig.json ./
COPY web ./web
RUN npm run build

FROM node:24.18.0-bookworm-slim
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY src ./src
ENV HOST=0.0.0.0
USER node
EXPOSE 8085
CMD ["node","src/server.mjs"]
