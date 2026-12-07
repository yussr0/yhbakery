# YH Bakery — static site (HTML5 + CSS3 + vanilla JS)

Open `index.html` (or run `python3 -m http.server` in this folder). No build step.

## Images
Photos are NOT bundled (they could not be downloaded when this was built). Until you add them,
every `<img>` automatically falls back to the live site's image URL. For a fully offline site run
`sh download-assets.sh` (or `download-assets.bat` on Windows), or copy the originals into
`assets/images/` and `assets/products/` using the same file names.

## Where to edit
- `js/data.js` — all products, prices, reviews, FAQ, catering, config (delivery fee, time slots)
- `css/style.css` — design tokens at the top (:root)
- Header/footer/cart drawer are injected by `js/main.js` + `js/cart.js`

## Items that were not visible on the live site (marked ASSUMED in data.js)
- FAQ answers, review wording (paraphrased), delivery fee (400 DA), checkout time slots
- Option groups for products other than Classic Fudge, and the "Loaded" box filter
- Checkout page copy (that page could not be read) — built from your brief

Forms and checkout are simulated: nothing is sent and no payment is taken.
Fonts load from Google Fonts (Bricolage Grotesque, Geist).
# yhbakery
