#!/bin/sh
# Packages www/ into update/web.zip stamped with the build number in update/version.json
set -e
cd "$(dirname "$0")/.."
B=$(python3 -c "import json;print(json.load(open('update/version.json'))['build'])")
T=$(mktemp -d); cp -r www/. "$T"/
sed -i "s/__BUILD__/$B/" "$T/index.html"
rm -f update/web.zip; (cd "$T" && zip -qr - .) > update/web.zip
echo "packaged build $B"
