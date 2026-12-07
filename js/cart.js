/* ==========================================================================
   YH Bakery — shopping cart + slide-out drawer (sessionStorage)
   ========================================================================== */
var Cart = (function () {
  var KEY = 'yh_cart_v1';
  var items = load();
  var drawer, overlay, lastFocus;

  function load() { try { return JSON.parse(sessionStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(items)); } catch (e) { } update(); }
  function count() { return items.reduce(function (n, i) { return n + i.qty; }, 0); }
  function subtotal() { return items.reduce(function (n, i) { return n + i.unit * i.qty; }, 0); }
  function makeKey(it) { return [it.id, (it.options || []).join('|'), it.note || '', it.unit].join('::'); }

  /* item: {id,name,unit,qty,options:[],note,image,link} */
  function add(it) {
    it.qty = Math.max(1, it.qty || 1);
    it.key = makeKey(it);
    var ex = items.filter(function (x) { return x.key === it.key; })[0];
    if (ex) ex.qty += it.qty; else items.push(it);
    save();
  }
  function setQty(key, qty) {
    items = items.map(function (i) { if (i.key === key) i.qty = qty; return i; }).filter(function (i) { return i.qty > 0; });
    save();
  }
  function remove(key) { items = items.filter(function (i) { return i.key !== key; }); save(); }
  function clear() { items = []; save(); }

  function mount() {
    if (drawer) return;
    overlay = document.createElement('div');
    overlay.className = 'drawer-overlay';
    overlay.addEventListener('click', close);
    drawer = document.createElement('aside');
    drawer.className = 'cart-drawer';
    drawer.id = 'cart-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', 'Your bag');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(overlay);
    document.body.appendChild(drawer);
    drawer.addEventListener('click', function (e) {
      var t = e.target.closest('[data-act]'); if (!t) return;
      var key = t.getAttribute('data-key'); var act = t.getAttribute('data-act');
      var it = items.filter(function (i) { return i.key === key; })[0];
      if (act === 'close') close();
      if (act === 'inc' && it) setQty(key, it.qty + 1);
      if (act === 'dec' && it) setQty(key, it.qty - 1);
      if (act === 'rm') remove(key);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    update();
  }

  function render() {
    if (!drawer) return;
    var sub = subtotal(), free = YH.config.freeDeliveryOver, left = free - sub;
    var body;
    if (!items.length) {
      body = '<div class="drawer-empty"><p class="drawer-empty-title">Your bag is empty</p><p>Brownies don’t add themselves.</p>' +
        '<a class="btn btn-primary" href="menu.html">Browse the menu</a></div>';
    } else {
      body = '<ul class="drawer-list">' + items.map(function (i) {
        var opts = (i.options && i.options.length) ? '<p class="drawer-opts">' + YH.esc(i.options.join(' · ')) + '</p>' : '';
        var note = i.note ? '<p class="drawer-opts">Gift note: “' + YH.esc(i.note) + '”</p>' : '';
        var thumb = i.image ? YH.img(i.image, i.name, 'drawer-thumb') : '<span class="drawer-thumb drawer-thumb-ph">YH</span>';
        return '<li class="drawer-item">' + thumb +
          '<div class="drawer-info"><p class="drawer-name">' + YH.esc(i.name) + '</p>' + opts + note +
          '<div class="qty qty-sm"><button type="button" data-act="dec" data-key="' + YH.esc(i.key) + '" aria-label="Decrease quantity of ' + YH.esc(i.name) + '">−</button>' +
          '<span aria-live="polite">' + i.qty + '</span>' +
          '<button type="button" data-act="inc" data-key="' + YH.esc(i.key) + '" aria-label="Increase quantity of ' + YH.esc(i.name) + '">+</button></div></div>' +
          '<div class="drawer-side"><p class="drawer-price">' + YH.fmt(i.unit * i.qty) + '</p>' +
          '<button type="button" class="link-btn" data-act="rm" data-key="' + YH.esc(i.key) + '">Remove</button></div></li>';
      }).join('') + '</ul>';
    }
    var hint = items.length ? (left > 0
      ? '<p class="drawer-hint">Add ' + YH.fmt(left) + ' more for free delivery.</p>'
      : '<p class="drawer-hint ok">You’ve unlocked free delivery.</p>') : '';
    var foot = items.length ? '<div class="drawer-foot">' + hint +
      '<div class="drawer-row"><span>Subtotal</span><strong>' + YH.fmt(sub) + '</strong></div>' +
      '<p class="drawer-small">Delivery and any discounts are calculated at checkout.</p>' +
      '<a class="btn btn-primary btn-block" href="checkout.html">Checkout</a>' +
      '<button type="button" class="btn btn-ghost btn-block" data-act="close">Keep browsing</button></div>' : '';
    drawer.innerHTML = '<div class="drawer-head"><h2>Your bag <span class="drawer-count">(' + count() + ')</span></h2>' +
      '<button type="button" class="icon-btn" data-act="close" aria-label="Close cart">✕</button></div>' + body + foot;
  }

  function update() {
    var n = count();
    var badge = document.getElementById('cart-count');
    var btn = document.getElementById('cart-btn');
    if (badge) { badge.textContent = n; badge.classList.toggle('has-items', n > 0); }
    if (btn) btn.setAttribute('aria-label', 'Open cart, ' + n + ' item' + (n === 1 ? '' : 's'));
    render();
    document.dispatchEvent(new CustomEvent('cart:change'));
  }

  function open() {
    mount(); lastFocus = document.activeElement;
    drawer.classList.add('open'); overlay.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    var c = drawer.querySelector('[data-act="close"]'); if (c) c.focus();
  }
  function close() {
    if (!drawer) return;
    drawer.classList.remove('open'); overlay.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  return { add: add, remove: remove, setQty: setQty, clear: clear, items: function () { return items.slice(); },
    count: count, subtotal: subtotal, open: open, close: close, mount: mount, update: update };
})();
