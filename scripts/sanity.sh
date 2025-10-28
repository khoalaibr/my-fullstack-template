#!/usr/bin/env bash
set -euo pipefail

echo "[*] Levantando stack..."
docker compose up -d

echo "[*] Esperando backend..."
sleep 3

echo "[*] Probar backend health:"
curl -s http://localhost:8080/api/v1/health || true
echo
echo "[*] Recordá: auth/gateway viven en tu stack de microservicios (puerto 8000)"