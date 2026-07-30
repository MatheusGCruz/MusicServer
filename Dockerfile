FROM node:20-alpine AS base

RUN apk add --no-cache \
    python3 \
    py3-pip \
    ffmpeg \
    curl \
    && pip3 install --break-system-packages yt-dlp

WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json* ./
RUN npm ci --only=production

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .

EXPOSE 3016

CMD ["node", "index.js"]
