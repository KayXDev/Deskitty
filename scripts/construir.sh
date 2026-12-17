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
for ARQ in arm64 x86_64; do
  swiftc -swift-version 5 -O -target "$ARQ-apple-macos12.0" app/*.swift -o "build/Deskitty-$ARQ" \
    -framework Cocoa -framework WebKit -framework ServiceManagement
done
lipo -create build/Deskitty-arm64 build/Deskitty-x86_64 -output "$APP/Contents/MacOS/Deskitty"
rm build/Deskitty-arm64 build/Deskitty-x86_64
sed "s/__VERSION__/$VERSION/g" app/Info.plist > "$APP/Contents/Info.plist"
cp -R web "$APP/Contents/Resources/web"
rm -f "$APP/Contents/Resources/web/demo.html"
cp recursos/Deskitty.icns "$APP/Contents/Resources/"
codesign --force --sign "${FIRMA:--}" "$APP"
mkdir build/dmg && cp -R "$APP" build/dmg/ && ln -s /Applications build/dmg/Applications
hdiutil create -quiet -volname Deskitty -srcfolder build/dmg -ov -format UDZO build/Deskitty.dmg
rm -rf build/dmg
echo "Listo: $APP y build/Deskitty.dmg"
