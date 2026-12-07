#!/usr/bin/env sh
# Downloads the original YH Bakery photos into assets/ so the site works fully offline.
# Run once from this folder:  sh download-assets.sh
BASE="https://yhbakery.vercel.app/images"
mkdir -p assets/images assets/products
for f in hero promo story catering; do curl -fL "$BASE/$f.png" -o "assets/images/$f.png" && echo "ok $f"; done
for f in classic caramel peanut raspberry espresso blondie chunk-cookie triple-cookie birthday-cookie fudge-cake pink-velvet cold-brew hot-chocolate brownie-sundae mousse-jar; do
  curl -fL "$BASE/products/$f.png" -o "assets/products/$f.png" && echo "ok $f"; done
