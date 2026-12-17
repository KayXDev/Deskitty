#!/bin/bash
# Construye build/Deskitty.app y build/Deskitty.dmg. Uso: ./scripts/construir.sh [versión]
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION="${1:-1.0.0}"
if ! xcode-select -p >/dev/null 2>&1; then
  echo "Faltan las herramientas de Apple. Instálalas con: xcode-select --install"; exit 1
fi
APP=build/Deskitty.app
rm -rf build && mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
compilar() { # arquitectura y opciones extra
  local arq="$1"; shift
  swiftc -swift-version 5 -O -target "$arq-apple-macos12.0" "$@" app/*.swift -o "build/Deskitty-$arq" \
    -framework Cocoa -framework WebKit -framework ServiceManagement
}
# La de este Mac es obligatoria. La otra se añade si las herramientas de Apple la permiten.
ESTE="$(uname -m)"
if [ "$ESTE" = arm64 ]; then OTRO=x86_64; else OTRO=arm64; fi
echo "Compilando para este Mac ($ESTE)..."
compilar "$ESTE"
LISTAS=("build/Deskitty-$ESTE")
echo "Compilando también para $OTRO..."
if compilar "$OTRO" -runtime-compatibility-version none >build/otro.log 2>&1; then
  LISTAS+=("build/Deskitty-$OTRO")
  PARA="Apple Silicon e Intel"
else
  if [ "$ESTE" = arm64 ]; then PARA="solo Apple Silicon"; else PARA="solo Intel"; fi
  echo "No se ha podido para $OTRO; la app será $PARA. Detalles en build/otro.log"
fi
lipo -create "${LISTAS[@]}" -output "$APP/Contents/MacOS/Deskitty"
rm -f build/Deskitty-arm64 build/Deskitty-x86_64
sed "s/__VERSION__/$VERSION/g" app/Info.plist > "$APP/Contents/Info.plist"
cp -R web "$APP/Contents/Resources/web"
rm -f "$APP/Contents/Resources/web/demo.html" "$APP"/Contents/Resources/web/*.go
cp recursos/Deskitty.icns "$APP/Contents/Resources/"
codesign --force --sign "${FIRMA:--}" "$APP"
mkdir build/dmg && cp -R "$APP" build/dmg/ && ln -s /Applications build/dmg/Applications
hdiutil create -quiet -volname Deskitty -srcfolder build/dmg -ov -format UDZO build/Deskitty.dmg
rm -rf build/dmg
echo "Listo: build/Deskitty.dmg ($PARA)"
