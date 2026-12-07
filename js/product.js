/* YH Bakery — product detail page (product.html?slug=classic-fudge) */
(function () {
  var root = document.getElementById('product-root'); if (!root) return;
  var slug = new URLSearchParams(location.search).get('slug') || 'classic-fudge';
  var p = YH.bySlug(slug);

  if (!p) {
    root.innerHTML = '<div class="container section"><div class="empty-state"><h1 class="h2">We couldn’t find that one.</h1><p>It may have sold out of the oven.</p><a class="btn btn-primary" href="menu.html">Back to the menu</a></div></div>';
    return;
  }
  document.title = p.name + ' — YH Bakery';
  var groups = YH.optionsFor(p);
  var sel = {}; groups.forEach(function (g) { sel[g.id] = 0; });
  var qty = 1;

  function unit() { var u = p.price; groups.forEach(function (g) { u += g.choices[sel[g.id]].add; }); return u; }

  var related = YH.products.filter(function (x) { return x.slug !== p.slug && x.category === p.category; });
  if (related.length < 4) related = related.concat(YH.products.filter(function (x) { return x.slug !== p.slug && x.category !== p.category; }));
  related = related.slice(0, 4);

  root.innerHTML =
    '<div class="container section-sm"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="menu.html">Menu</a><span>/</span><a href="menu.html?category=' + p.category + '">' + YH.esc(YH.catLabel(p.category)) + '</a></nav>' +
    '<div class="product-layout">' +
    '<div class="product-media reveal">' + YH.imgNow(YH.productImg(p), p.name, 'product-img') + (p.badge ? '<span class="badge' + (p.badge === 'New' ? ' badge-new' : '') + '">' + p.badge + '</span>' : '') + '</div>' +
    '<div class="product-info">' +
    '<h1 class="h1-product">' + YH.esc(p.name) + '</h1>' +
    '<p class="product-price"><span class="from">' + (groups.length ? 'from ' : '') + '</span>' + YH.fmt(p.price) + '</p>' +
    '<p class="product-long">' + YH.esc(p.long || p.desc) + '</p>' +
    '<form id="product-form" novalidate>' +
    groups.map(function (g) {
      return '<fieldset class="opt-group"><legend>' + g.label + '</legend><div class="opt-row">' + g.choices.map(function (c, i) {
        return '<label class="opt"><input type="radio" name="' + g.id + '" value="' + i + '"' + (i === 0 ? ' checked' : '') + '><span>' + c.label + (c.add ? ' <em>+' + YH.fmt(c.add) + '</em>' : '') + '</span></label>';
      }).join('') + '</div></fieldset>';
    }).join('') +
    '<div class="field"><span class="label">Quantity</span><div class="qty" role="group" aria-label="Quantity"><button type="button" id="q-dec" aria-label="Decrease">−</button><span id="q-val" aria-live="polite">1</span><button type="button" id="q-inc" aria-label="Increase">+</button></div></div>' +
    '<div class="field"><label class="label" for="gift-note">Gift note <small>(optional)</small></label><textarea id="gift-note" rows="2" maxlength="140" placeholder="Happy birthday, Yasmine!"></textarea></div>' +
    '<div class="product-actions"><button type="button" class="btn btn-primary" id="add-bag">Add to bag</button><button type="button" class="btn btn-ghost" id="add-view">Add &amp; view bag</button></div>' +
    '<p class="product-total">Total: <strong id="p-total"></strong></p>' +
    '</form>' +
    '<ul class="product-meta"><li><strong>Allergens</strong><span>' + YH.esc(p.allergens || 'Ask us about ingredients before you order. Our home kitchen handles peanuts and tree nuts.') + '</span></li>' +
    '<li><strong>Pickup or delivery</strong><span>Pickup from the kitchen or home delivery. Free delivery over ' + YH.fmt(YH.config.freeDeliveryOver) + '.</span></li></ul>' +
    '</div></div></div>' +
    '<section class="section section-muted"><div class="container"><h2 class="h2">You might also like</h2><div class="grid grid-4" id="related-grid">' +
    related.map(function (x) { return YH_UI.productCard(x); }).join('') + '</div></div></section>';

  var total = document.getElementById('p-total'), addBtn = document.getElementById('add-bag');
  function refresh() { total.textContent = YH.fmt(unit() * qty); document.getElementById('q-val').textContent = qty; }
  document.getElementById('product-form').addEventListener('change', function (e) {
    if (e.target.type === 'radio') { sel[e.target.name] = parseInt(e.target.value, 10); refresh(); }
  });
  document.getElementById('q-dec').addEventListener('click', function () { qty = Math.max(1, qty - 1); refresh(); });
  document.getElementById('q-inc').addEventListener('click', function () { qty = Math.min(20, qty + 1); refresh(); });

  function addToBag() {
    var labels = groups.map(function (g) { return g.choices[sel[g.id]].label; }).filter(function (l) { return l !== 'Single'; });
    Cart.add({ id: p.slug, name: p.name, unit: unit(), qty: qty, options: labels, note: document.getElementById('gift-note').value.trim(), image: YH.productImg(p), link: 'product.html?slug=' + p.slug });
  }
  addBtn.addEventListener('click', function () { addToBag(); toast(p.name + ' added to your bag'); });
  document.getElementById('add-view').addEventListener('click', function () { addToBag(); Cart.open(); });
  YH_UI.bindQuickAdd(document.getElementById('related-grid'));
  refresh();
  if (window.YH_reveal) YH_reveal();
})();
