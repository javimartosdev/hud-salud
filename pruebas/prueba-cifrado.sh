#!/usr/bin/env bash
# Prueba de compatibilidad: cifra el JSON de ejemplo con el mismo código de Python
# que usa la Action (cryptography/AESGCM) y lo descifra con js/cifrado.js (Web Crypto en Node).
# Uso: bash pruebas/prueba-cifrado.sh   (desde la carpeta hud-salud)
# No escribe archivos: todo va por tuberías. La frase es aleatoria y de un solo uso.
set -euo pipefail
cd "$(dirname "$0")/.."
FRASE_PRUEBA="prueba-$(python3 -c 'import secrets;print(secrets.token_hex(8))')"
export FRASE_PRUEBA
python3 -I - data/salud.json <<'PY' | node pruebas/descifrar-stdin.mjs
import base64, json, os, sys
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
plano = open(sys.argv[1], encoding="utf-8").read().encode("utf-8")
salt, iv = os.urandom(16), os.urandom(12)
clave = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=210_000).derive(os.environ["FRASE_PRUEBA"].encode())
print(json.dumps({"version": 2, "cifrado": True, "alg": "AES-256-GCM", "kdf": "PBKDF2-SHA256", "iteraciones": 210000,
  "salt": base64.b64encode(salt).decode(), "iv": base64.b64encode(iv).decode(),
  "datos": base64.b64encode(AESGCM(clave).encrypt(iv, plano, None)).decode(), "actualizado": "2026-11-27T23:30:00+01:00"}))
PY
