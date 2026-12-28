#!/usr/bin/env bash
# bash install-hero.sh  (from the quicksellzone folder)
set -e
cd "$(dirname "$0")/frontend"
if grep -q "<Hero " app/page.js; then echo "Hero already installed."; exit 0; fi
grep -q '<header className="hero">' app/page.js || { echo 'Hero section not found in app/page.js. Send me that file.'; exit 1; }
cp app/page.js app/page.before-hero.js
sed -i '/<header className="hero">/,/<\/header>/c\    <Hero categories={categories} products={products} />' app/page.js
sed -i "s#^import './home.css';#&\nimport Hero from './hero';#" app/page.js
if grep -q '^ *<Promos />' app/page.js; then sed -i '/^ *<Promos \/>$/d' app/page.js; sed -i '/<Hero categories/a\    <Promos />' app/page.js; fi
grep -n "Hero" app/page.js
echo "Done."
