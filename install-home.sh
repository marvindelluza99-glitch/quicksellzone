#!/usr/bin/env bash
# Run from the quicksellzone folder: bash install-home.sh
set -e
cd "$(dirname "$0")/frontend"
[ -f app/home-new.js ] || { echo "app/home-new.js not found. Unzip first."; exit 1; }
[ -f app/page.old.js ] || cp app/page.js app/page.old.js
if grep -q "<Promos" app/page.old.js && [ -f app/promos.js ]; then
  sed -i "s#^import './home.css';#import Promos from './promos';\n&#; s#<header className=\"hero\">#<Promos />\n    &#" app/home-new.js
  echo "Kept your promo banner."
fi
mv app/home-new.js app/page.js
echo "Done. Old home page saved as app/page.old.js"
