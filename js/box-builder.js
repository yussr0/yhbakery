/* YH Bakery — Build a box: choose 4 / 6 / 9, fill slots, Surprise me, add to bag */
(function () {
  var root = document.getElementById('box-app'); if (!root) return;
  var params = new URLSearchParams(location.search);
  var size = parseInt(params.get('size'), 10); if ([4, 6, 9].indexOf(size) < 0) size = 6;
  var filter = 'all';
  var slots = []; // array of product slugs, length <= size

  var sizeEl = document.getElementById('box-sizes'), slotsEl = document.getElementById('box-slots'),
    flavEl = document.getElementById('box-flavors'), filtEl = document.getElementById('box-filters'),
    countEl = document.getElementById('box-count'), pickEl = document.getElementById('box-pick'),
    totalEl = document.getElementById('box-total'), saveEl = document.getElementById('box-save'),
    addBtn = document.getElementById('box-add'), surprise = document.getElementById('box-surprise'),
    clearBtn = document.getElementById('box-clear'), noteEl = document.getElementById('box-note'), noteWrap = document.getElementById('box-note-wrap');

  function flavors() { return YH.boxFlavors.map(YH.bySlug); }
  function visible() {
    return flavors().filter(function (p) {
      if (filter === 'nutfree') return !p.nuts;
      if (filter === 'loaded') return YH.boxLoaded.indexOf(p.slug) > -1;
      return true;
    });
  }
  function subtotal() { return slots.reduce(function (n, s) { return n + YH.bySlug(s).price; }, 0); }
  function discount() { return size === 9 ? Math.round(subtotal() * YH.config.boxNineDiscount) : 0; }

  function renderSizes() {
    sizeEl.innerHTML = [4, 6, 9].map(function (n) {
      return '<button type="button" class="size-opt' + (n === size ? ' active' : '') + '" data-size="' + n + '" aria-pressed="' + (n === size) + '"><span class="size-n">Box of ' + n + '</span>' +
        (n === 9 ? '<span class="size-tag">−10%</span>' : '') + '</button>';
    }).join('');
  }
  function renderFilters() {
    var f = [['all', 'All'], ['loaded', 'Loaded'], ['nutfree', 'Nut-free']];
    filtEl.innerHTML = f.map(function (x) { return '<button type="button" class="chip' + (filter === x[0] ? ' active' : '') + '" data-f="' + x[0] + '">' + x[1] + '</button>'; }).join('');
  }
  function renderFlavors() {
    var full = slots.length >= size;
    flavEl.innerHTML = visible().map(function (p) {
      return '<article class="flavor"><div class="flavor-media">' + YH.img(YH.productImg(p), p.name, 'flavor-img') +
        (p.nuts ? '<span class="badge badge-warn">Contains nuts</span>' : '') + '</div>' +
        '<div class="flavor-body"><div class="card-top"><h3 class="card-title">' + YH.esc(p.name) + '</h3><span class="price">' + YH.fmt(p.price) + '</span></div>' +
        '<p class="card-desc">' + YH.esc(p.desc) + '</p>' +
        '<button type="button" class="btn btn-soft btn-sm" data-add="' + p.slug + '"' + (full ? ' disabled' : '') + ' aria-label="Add ' + YH.esc(p.name) + ' to box">Add ' + YH.esc(p.name) + ' to box</button></div></article>';
    }).join('');
  }
  function renderSlots() {
    var html = '';
    for (var i = 0; i < size; i++) {
      var s = slots[i];
      if (s) { var p = YH.bySlug(s);
        html += '<button type="button" class="slot filled" data-remove="' + i + '" aria-label="Slot ' + (i + 1) + ': ' + YH.esc(p.name) + '. Tap to remove">' +
          YH.img(YH.productImg(p), p.name, 'slot-img') + '<span class="slot-n">' + (i + 1) + '</span><span class="slot-x" aria-hidden="true">✕</span></button>';
      } else html += '<div class="slot" aria-label="Slot ' + (i + 1) + ': empty"><span class="slot-n">' + (i + 1) + '</span></div>';
    }
    slotsEl.className = 'slots slots-' + size; slotsEl.innerHTML = html;
  }
  function renderTotals() {
    countEl.textContent = slots.length + '/' + size;
    var left = size - slots.length;
    pickEl.textContent = left > 0 ? 'Pick ' + left + ' brownie' + (left === 1 ? '' : 's') + '.' : 'Your box is full.';
    var d = discount(), t = subtotal() - d;
    totalEl.textContent = YH.fmt(t);
    saveEl.textContent = d ? 'Winter Nine: −' + YH.fmt(d) + ' (10% off)' : (size === 9 ? '' : 'Box of 9 gets 10% off');
    addBtn.disabled = slots.length !== size;
    addBtn.textContent = slots.length === size ? 'Add to bag — ' + YH.fmt(t) : 'Add to bag';
    clearBtn.hidden = !slots.length;
    noteWrap.hidden = size !== 9;
  }
  function renderAll() { renderSizes(); renderFilters(); renderFlavors(); renderSlots(); renderTotals(); }

  sizeEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-size]'); if (!b) return;
    size = parseInt(b.getAttribute('data-size'), 10);
    if (slots.length > size) slots = slots.slice(0, size);
    renderAll();
  });
  filtEl.addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (!b) return; filter = b.getAttribute('data-f'); renderFilters(); renderFlavors(); });
  flavEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add]'); if (!b || slots.length >= size) return;
    slots.push(b.getAttribute('data-add')); renderAll();
  });
  slotsEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-remove]'); if (!b) return;
    slots.splice(parseInt(b.getAttribute('data-remove'), 10), 1); renderAll();
  });
  surprise.addEventListener('click', function () {
    var pool = visible(); if (!pool.length) return;
    while (slots.length < size) slots.push(pool[Math.floor(Math.random() * pool.length)].slug);
    renderAll(); toast('Surprise! Your box is full.');
  });
  clearBtn.addEventListener('click', function () { slots = []; renderAll(); });
  addBtn.addEventListener('click', function () {
    if (slots.length !== size) return;
    var counts = {}; slots.forEach(function (s) { counts[s] = (counts[s] || 0) + 1; });
    var parts = Object.keys(counts).map(function (s) { return counts[s] + '× ' + YH.bySlug(s).name; });
    var opts = parts.slice(); if (size === 9) opts.push('Winter Nine −10%');
    Cart.add({ id: 'box-' + size + '-' + slots.slice().sort().join(','), name: 'Box of ' + size, unit: subtotal() - discount(), qty: 1, options: opts,
      note: size === 9 ? noteEl.value.trim() : '', image: YH.productImg(YH.bySlug(slots[0])), link: 'build-a-box.html?size=' + size });
    slots = []; if (noteEl) noteEl.value = ''; renderAll(); Cart.open();
  });
  renderAll();
})();
