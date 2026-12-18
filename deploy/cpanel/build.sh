#!/bin/sh
# Construit le paquet autonome pour le cPanel (Application Node.js).
set -e
STANDALONE=1 npm run build
cp -r .next/static .next/standalone/.next/static
rm -rf .next/standalone/public && cp -r public .next/standalone/public
cp deploy/cpanel/app.js .next/standalone/app.js
rm -f smd-app.zip
(cd .next/standalone && zip -qr ../../smd-app.zip . -x "*.map")
echo "Paquet prêt : smd-app.zip"
