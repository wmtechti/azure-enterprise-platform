#!/usr/bin/env bash
set -euo pipefail

TAG="${1:-latest}"
ENV_FILE="/opt/servicedesk/servicedesk.env"

if [ ! -f "$ENV_FILE" ]; then
  echo "ERRO: $ENV_FILE nao encontrado na VPS." >&2
  exit 1
fi

set -a
. "$ENV_FILE"
set +a

export SERVICEDESK_BACKEND_IMAGE="servicedesk-backend:${TAG}"
export SERVICEDESK_FRONTEND_IMAGE="servicedesk-frontend:${TAG}"

docker build -t "$SERVICEDESK_BACKEND_IMAGE" ./backend
docker build -t "$SERVICEDESK_FRONTEND_IMAGE" \
  --build-arg VITE_API_BASE_URL="https://servicedesk.maldonadopro.com" \
  ./frontend

docker stack deploy -c deploy/stack-vps.yaml servicedesk
