#!/usr/bin/env bash
set -euo pipefail

for app in web crm backend; do
  if [ -f "$app/.env" ]; then
    echo "[skip] $app/.env ya existe"
  else
    if [ -f "$app/.env.development" ]; then
      cp "$app/.env.development" "$app/.env"
      echo "[ok] $app/.env creado desde .env.development"
    fi
  fi
done

echo "[i] Listo. Revisá VITE_API_URL y VITE_DEFAULT_TENANT en web/crm/.env"