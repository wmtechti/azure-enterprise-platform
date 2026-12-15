#!/usr/bin/env bash
set -euo pipefail

ACTION="${1:-}"
API_URL="${API_URL:-http://localhost:5000}"
DEMO_EMAIL="${DEMO_EMAIL:-admin@servicedesk.local}"
DEMO_PASSWORD="${DEMO_PASSWORD:-Admin@123}"

usage() {
  cat >&2 <<EOF
Uso: $0 <seed|clear>

Variáveis de ambiente opcionais:
  API_URL        URL base da API (padrão: http://localhost:5000)
  DEMO_EMAIL     E-mail do usuário Admin (padrão: admin@servicedesk.local)
  DEMO_PASSWORD  Senha do usuário Admin (padrão: Admin@123)
EOF
  exit 1
}

if [[ "$ACTION" != "seed" && "$ACTION" != "clear" ]]; then
  usage
fi

BASE_URL="${API_URL%/}"

extract_token() {
  local json="$1"
  if command -v jq >/dev/null 2>&1; then
    printf '%s' "$json" | jq -r '.token // empty'
  elif command -v python3 >/dev/null 2>&1; then
    printf '%s' "$json" | python3 -c 'import json,sys; data=json.load(sys.stdin); print(data.get("token",""))'
  else
    printf '%s' "$json" | sed -n 's/.*"token"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p'
  fi
}

LOGIN_PAYLOAD=$(printf '{"email":"%s","password":"%s"}' "$DEMO_EMAIL" "$DEMO_PASSWORD")
LOGIN_TMP=$(mktemp)
trap 'rm -f "$LOGIN_TMP"' EXIT

LOGIN_STATUS=$(curl -sS -o "$LOGIN_TMP" -w '%{http_code}' \
  -X POST "${BASE_URL}/api/Auth/login" \
  -H "Content-Type: application/json" \
  -d "$LOGIN_PAYLOAD")

if [[ "$LOGIN_STATUS" != "200" ]]; then
  echo "Erro ao autenticar em ${BASE_URL}/api/Auth/login (HTTP ${LOGIN_STATUS}):" >&2
  cat "$LOGIN_TMP" >&2
  echo >&2
  exit 1
fi

TOKEN=$(extract_token "$(cat "$LOGIN_TMP")")
if [[ -z "$TOKEN" ]]; then
  echo "Erro: campo 'token' não encontrado na resposta de login." >&2
  cat "$LOGIN_TMP" >&2
  echo >&2
  exit 1
fi

RESP_TMP=$(mktemp)
trap 'rm -f "$LOGIN_TMP" "$RESP_TMP"' EXIT

if [[ "$ACTION" == "seed" ]]; then
  HTTP_METHOD="POST"
  ENDPOINT="${BASE_URL}/api/demo/seed"
else
  HTTP_METHOD="DELETE"
  ENDPOINT="${BASE_URL}/api/demo/clear"
fi

STATUS=$(curl -sS -o "$RESP_TMP" -w '%{http_code}' \
  -X "$HTTP_METHOD" "$ENDPOINT" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Accept: application/json")

if [[ "$STATUS" -lt 200 || "$STATUS" -ge 300 ]]; then
  echo "Erro em ${HTTP_METHOD} ${ENDPOINT} (HTTP ${STATUS}):" >&2
  cat "$RESP_TMP" >&2
  echo >&2
  exit 1
fi

cat "$RESP_TMP"
echo
