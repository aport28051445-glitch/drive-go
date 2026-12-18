FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html vite.config.js fleet.js ./
COPY public ./public
COPY src ./src
COPY scripts ./scripts
RUN npm run build

FROM node:24-alpine
ENV NODE_ENV=production DATA_DIR=/app/data
WORKDIR /app
COPY package.json server.js fleet.js rental.js ./
COPY --from=build /app/dist ./dist
RUN mkdir -p /app/data && chown -R node:node /app
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node","server.js"]
