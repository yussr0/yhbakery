@echo off
REM Downloads the original YH Bakery photos into assets\ (Windows 10+ has curl built in)
set BASE=https://yhbakery.vercel.app/images
if not exist assets\images mkdir assets\images
if not exist assets\products mkdir assets\products
for %%f in (hero promo story catering) do curl -fL "%BASE%/%%f.png" -o "assets\images\%%f.png"
for %%f in (classic caramel peanut raspberry espresso blondie chunk-cookie triple-cookie birthday-cookie fudge-cake pink-velvet cold-brew hot-chocolate brownie-sundae mousse-jar) do curl -fL "%BASE%/products/%%f.png" -o "assets\products\%%f.png"
echo Done.
pause
