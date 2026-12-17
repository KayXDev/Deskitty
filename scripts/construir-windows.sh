#!/bin/bash
# Construye build/Deskitty.exe desde cualquier sistema. Solo necesita Go (https://go.dev).
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p build
GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags "-H windowsgui -s -w" -o build/Deskitty.exe ./windows
echo "Listo: build/Deskitty.exe"
# El icono y el manifiesto van en windows/recursos_windows_amd64.syso. Para rehacerlo:
#   rsrc -arch amd64 -manifest windows/Deskitty.manifest -ico recursos/Deskitty.ico -o windows/recursos_windows_amd64.syso
