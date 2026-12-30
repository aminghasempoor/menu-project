FROM docker.arvancloud.ir/node:22-alpine AS builder

WORKDIR /app

RUN npm install -g pnpm@10.10.0

COPY pnpm-lock.yaml package.json ./
RUN pnpm install --frozen-lockfile

COPY . .
# next build reads NEXT_PUBLIC_* from .env and inlines them
RUN grep -qE '^NEXT_PUBLIC_API_URL="?http' .env || { echo "Set NEXT_PUBLIC_API_URL in .env"; exit 1; }
ENV DOCKER_BUILD=1
RUN pnpm build

FROM docker.arvancloud.ir/node:22-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=3000

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000
CMD ["node", "server.js"]
