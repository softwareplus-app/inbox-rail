#!/bin/sh
# Builds the Chrome Web Store zip, with the license files it must include.
set -e
cd "$(dirname "$0")"
version=$(sed -n 's/.*"version": "\([^"]*\)".*/\1/p' manifest.json)
out="Inbox-Rail-upload-$version.zip"
rm -f "$out"
zip -qr "$out" manifest.json background.js feed.js content.js leave.js \
  options.html options.js icons LICENSE THIRD_PARTY_NOTICES.md -x '*.DS_Store'
echo "Created $out"
