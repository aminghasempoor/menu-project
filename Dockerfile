FROM docker.arvancloud.ir/node:22-alpine AS builder

WORKDIR /app

RUN npm install -g pnpm@10.10.0

COPY pnpm-lock.yaml package.json ./
RUN pnpm install --frozen-lockfile

# NEXT_PUBLIC_* are inlined at build time, so they must be build args
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_VERSION
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_PUBLIC_VERSION=$NEXT_PUBLIC_VERSION

COPY . .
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
