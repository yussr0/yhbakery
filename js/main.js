/* ==========================================================================
   YH Bakery — shared layout (header / footer), search, mobile nav, toasts,
   and the small renderers used by home / about / reviews pages.
   ========================================================================== */
(function () {
  document.documentElement.classList.add('js');
  var page = document.body.getAttribute('data-page') || '';

  var ICON = {
    search: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    user: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>',
    bag: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    menu: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    star: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2 6.3 20.3l1.2-6.4L2.8 9.5l6.4-.8L12 2.8Z"/></svg>'
  };
  window.YH_ICON = ICON;

  var NAV = [
    ['index.html', 'Home', 'home'], ['menu.html', 'Menu', 'menu'], ['build-a-box.html', 'Build a box', 'box'],
    ['about.html', 'About', 'about'], ['reviews.html', 'Reviews', 'reviews'], ['catering.html', 'Catering', 'catering'],
    ['contact.html', 'Contact', 'contact']
  ];

  function headerHTML() {
    var links = NAV.map(function (n) {
      return '<a href="' + n[0] + '"' + (n[2] === page || (n[2] === 'menu' && page === 'product') ? ' class="active" aria-current="page"' : '') + '>' + n[1] + '</a>';
    }).join('');
    return '<a class="skip-link" href="#main">Skip to content</a>' +
      '<header class="site-header" id="site-header"><div class="container nav-row">' +
      '<a class="brand" href="index.html" aria-label="YH Bakery — home"><img src="assets/images/logo.svg" alt="YH Bakery" width="160" height="38"></a>' +
      '<nav class="main-nav" id="main-nav" aria-label="Main">' + links +
      '<a class="nav-account-m" href="account.html">Account &amp; rewards</a></nav>' +
      '<div class="nav-actions">' +
      '<div class="search-wrap"><button type="button" class="icon-btn" id="search-toggle" aria-label="Search the menu" aria-expanded="false">' + ICON.search + '</button>' +
      '<div class="search-pop" id="search-pop" hidden><label class="sr-only" for="search-input">Search the menu</label>' +
      '<input type="search" id="search-input" placeholder="Search the menu" autocomplete="off"><ul id="search-results" class="search-results"></ul></div></div>' +
      '<a class="icon-btn" href="account.html" aria-label="Account and rewards">' + ICON.user + '</a>' +
      '<button type="button" class="icon-btn cart-btn" id="cart-btn" aria-label="Open cart, 0 items">' + ICON.bag + '<span class="cart-count" id="cart-count">0</span></button>' +
      '<button type="button" class="icon-btn nav-toggle" id="nav-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="main-nav">' + ICON.menu + '</button>' +
      '</div></div></header>';
  }

  function footerHTML() {
    var c = YH.config;
    return '<footer class="site-footer"><div class="container">' +
      '<div class="footer-grid">' +
      '<div class="footer-brand"><a href="index.html"><img src="assets/images/logo-light.svg" alt="YH Bakery" width="170" height="40"></a>' +
      '<p>Brownies, cookies, cakes and drinks, baked by hand in our home kitchen in Algeria.</p>' +
      '<p class="footer-contact"><a href="' + c.phoneHref + '">' + c.phone + '</a><br><a href="mailto:' + c.email + '">' + c.email + '</a></p></div>' +
      '<div><h3>Shop</h3><ul><li><a href="menu.html">Full menu</a></li><li><a href="build-a-box.html">Build a box</a></li><li><a href="catering.html">Catering</a></li><li><a href="account.html#gift-cards">Gift cards</a></li></ul></div>' +
      '<div><h3>Bakery</h3><ul><li><a href="about.html">Our story</a></li><li><a href="reviews.html">Customer reviews</a></li><li><a href="contact.html">Contact</a></li><li><a href="account.html">Crumbs rewards</a></li></ul></div>' +
      '<div><h3>Follow</h3><ul><li><a href="https://instagram.com" target="_blank" rel="noopener">Instagram</a></li><li><a href="https://tiktok.com" target="_blank" rel="noopener">TikTok</a></li><li><a href="https://facebook.com" target="_blank" rel="noopener">Facebook</a></li></ul></div>' +
      '</div>' +
      '<div class="footer-bottom"><p>© 2026 YH Bakery. All rights reserved.</p>' +
      '<p>Our home kitchen handles peanuts and tree nuts.</p></div></div></footer>';
  }

  var hSlot = document.getElementById('site-header-slot'), fSlot = document.getElementById('site-footer-slot');
  if (hSlot) hSlot.outerHTML = headerHTML();
  if (fSlot) fSlot.outerHTML = footerHTML();

  /* ---- toast ---- */
  var toastEl;
  window.toast = function (msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastEl._t); toastEl._t = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  };

  /* ---- header behaviour ---- */
  Cart.mount();
  var cartBtn = document.getElementById('cart-btn'); if (cartBtn) cartBtn.addEventListener('click', Cart.open);
  var header = document.getElementById('site-header');
  function onScroll() { if (header) header.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var navToggle = document.getElementById('nav-toggle'), mainNav = document.getElementById('main-nav');
  if (navToggle) navToggle.addEventListener('click', function () {
    var open = mainNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open)); navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('nav-open', open);
  });

  /* ---- search dropdown ---- */
  var sToggle = document.getElementById('search-toggle'), sPop = document.getElementById('search-pop'),
    sInput = document.getElementById('search-input'), sList = document.getElementById('search-results');
  function sRender() {
    var q = sInput.value.trim().toLowerCase();
    if (!q) { sList.innerHTML = '<li class="search-empty">Start typing to search the menu</li>'; return; }
    var hits = YH.products.filter(function (p) { return (p.name + ' ' + p.desc + ' ' + YH.catLabel(p.category)).toLowerCase().indexOf(q) > -1; }).slice(0, 6);
    sList.innerHTML = hits.length ? hits.map(function (p) {
      return '<li><a href="product.html?slug=' + p.slug + '">' + YH.img(YH.productImg(p), p.name, 'search-thumb') +
        '<span class="search-name">' + YH.esc(p.name) + '<small>' + YH.esc(YH.catLabel(p.category)) + '</small></span><span class="search-price">' + YH.fmt(p.price) + '</span></a></li>';
    }).join('') + '<li class="search-all"><a href="menu.html?q=' + encodeURIComponent(q) + '">See all results ' + ICON.arrow + '</a></li>'
      : '<li class="search-empty">No matches for “' + YH.esc(q) + '”</li>';
  }
  function sOpen(o) {
    sPop.hidden = !o; sToggle.setAttribute('aria-expanded', String(o));
    if (o) { sInput.focus(); sRender(); }
  }
  if (sToggle) {
    sToggle.addEventListener('click', function (e) { e.stopPropagation(); sOpen(sPop.hidden); });
    sInput.addEventListener('input', sRender);
    sInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && sInput.value.trim()) location.href = 'menu.html?q=' + encodeURIComponent(sInput.value.trim());
      if (e.key === 'Escape') sOpen(false);
    });
    document.addEventListener('click', function (e) { if (!sPop.hidden && !e.target.closest('.search-wrap')) sOpen(false); });
  }

  /* ---- scroll reveal ---- */
  function reveal() {
    var els = document.querySelectorAll('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---- shared renderers ---- */
  window.YH_UI = {
    productCard: function (p, opts) {
      opts = opts || {};
      return '<article class="card product-card reveal">' +
        '<a class="card-media" href="product.html?slug=' + p.slug + '" aria-label="' + YH.esc(p.name) + '">' + YH.img(YH.productImg(p), p.name, 'card-img') +
        (p.badge ? '<span class="badge' + (p.badge === 'New' ? ' badge-new' : '') + '">' + p.badge + '</span>' : '') + '</a>' +
        '<div class="card-body"><div class="card-top"><h3 class="card-title"><a href="product.html?slug=' + p.slug + '">' + YH.esc(p.name) + '</a></h3>' +
        '<span class="price">' + YH.fmt(p.price) + '</span></div>' +
        '<p class="card-desc">' + YH.esc(p.desc) + '</p>' +
        '<button type="button" class="btn btn-soft btn-sm quick-add" data-slug="' + p.slug + '">Add to bag</button></div></article>';
    },
    quickAddDefault: function (p) {
      var opts = YH.optionsFor(p), picked = [], add = 0;
      opts.forEach(function (g) { picked.push(g.choices[0].label); add += g.choices[0].add; });
      var labels = picked.filter(function (l) { return l !== 'Single'; });
      Cart.add({ id: p.slug, name: p.name, unit: p.price + add, qty: 1, options: labels, note: '', image: YH.productImg(p), link: 'product.html?slug=' + p.slug });
      toast(p.name + ' added to your bag');
    },
    bindQuickAdd: function (root) {
      (root || document).addEventListener('click', function (e) {
        var b = e.target.closest('.quick-add'); if (!b) return;
        var p = YH.bySlug(b.getAttribute('data-slug')); if (!p) return;
        YH_UI.quickAddDefault(p);
        b.textContent = 'Added ✓'; b.classList.add('done');
        setTimeout(function () { b.textContent = 'Add to bag'; b.classList.remove('done'); }, 1400);
      });
    },
    reviewCard: function (r) {
      var initials = r.name.split(' ').map(function (s) { return s.charAt(0); }).join('');
      return '<figure class="card review-card reveal"><div class="review-stars" aria-hidden="true">' + new Array(6).join(ICON.star) + '</div>' +
        '<blockquote>“' + YH.esc(r.text) + '”</blockquote>' +
        '<figcaption><span class="avatar">' + YH.esc(initials) + '</span><span><strong>' + YH.esc(r.name) + '</strong><br><small>' + YH.esc(r.city) + ' · ' + YH.esc(r.date) + ' · ' + YH.esc(r.item) + '</small></span></figcaption></figure>';
    },
    faq: function (el) {
      el.innerHTML = YH.faq.map(function (f, i) {
        return '<div class="faq-item"><h3><button type="button" class="faq-q" aria-expanded="false" aria-controls="faq-a' + i + '" id="faq-q' + i + '">' + YH.esc(f.q) +
          '<span class="faq-plus" aria-hidden="true"></span></button></h3><div class="faq-a" id="faq-a' + i + '" role="region" aria-labelledby="faq-q' + i + '"><div><p>' + YH.esc(f.a) + '</p></div></div></div>';
      }).join('');
      el.addEventListener('click', function (e) {
        var b = e.target.closest('.faq-q'); if (!b) return;
        var item = b.closest('.faq-item'), open = !item.classList.contains('open');
        el.querySelectorAll('.faq-item.open').forEach(function (o) { o.classList.remove('open'); o.querySelector('.faq-q').setAttribute('aria-expanded', 'false'); });
        if (open) { item.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
      });
    }
  };

  function $(id) { return document.getElementById(id); }

  /* ---- Home ---- */
  if (page === 'home') {
    var w = $('weekly-grid');
    if (w) { w.innerHTML = YH.weekly.map(function (s) { return YH_UI.productCard(YH.bySlug(s)); }).join(''); YH_UI.bindQuickAdd(w); }
    var cg = $('category-grid');
    if (cg) {
      var cats = YH.categories.filter(function (c) { return c.id !== 'all'; });
      var rep = { brownies: 'classic-fudge', cookies: 'chunk-and-salt', cakes: 'fudge-layer-cake', drinks: 'cold-brew', cups: 'brownie-sundae-cup' };
      cg.innerHTML = cats.map(function (c) {
        var n = YH.products.filter(function (p) { return p.category === c.id; }).length;
        var p = YH.bySlug(rep[c.id]);
        return '<a class="cat-card reveal" href="menu.html?category=' + c.id + '">' + YH.img(YH.productImg(p), c.label, 'cat-img') +
          '<span class="cat-info"><span class="cat-name">' + c.label + '</span><span class="cat-count">' + n + (c.id === 'brownies' ? ' pans' : '') + '</span></span></a>';
      }).join('');
    }
    var hr = $('home-reviews');
    if (hr) hr.innerHTML = YH.reviews.slice(0, 3).map(YH_UI.reviewCard).join('');
    var fq = $('faq-list'); if (fq) YH_UI.faq(fq);
  }

  /* ---- Reviews ---- */
  if (page === 'reviews') {
    var rl = $('reviews-list'); if (rl) rl.innerHTML = YH.reviews.map(YH_UI.reviewCard).join('');
  }

  /* ---- About ---- */
  if (page === 'about') {
    var tl = $('timeline');
    if (tl) tl.innerHTML = YH.timeline.map(function (t) {
      return '<li class="tl-item reveal"><span class="tl-year">' + t.year + '</span><p>' + YH.esc(t.text) + '</p></li>';
    }).join('');
    var vl = $('values');
    if (vl) vl.innerHTML = YH.values.map(function (v, i) {
      return '<div class="card value-card reveal"><span class="value-num">0' + (i + 1) + '</span><h3>' + YH.esc(v.title) + '</h3><p>' + YH.esc(v.text) + '</p></div>';
    }).join('');
  }

  window.YH_reveal = reveal;
  reveal();
})();
