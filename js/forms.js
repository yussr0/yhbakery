/* ==========================================================================
   YH Bakery — forms: catering selection + inquiry, contact, account
   (static site: validation + confirmation only; nothing is transmitted)
   ========================================================================== */
(function () {
  var E = YH.esc, $ = function (id) { return document.getElementById(id); };
  var page = document.body.getAttribute('data-page');

  var rules = {
    required: function (v, l) { return v.trim() ? '' : 'Enter ' + l + '.'; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter a valid email address.'; },
    phone: function (v) { return /^(0|\+213)[5-7]\d{8}$/.test(v.replace(/[\s.\-]/g, '')) ? '' : 'Enter a valid Algerian mobile number, e.g. 0555 12 34 56.'; },
    min: function (n, l) { return function (v) { return v.trim().length >= n ? '' : l; }; }
  };
  // checks: { fieldName: function(value) -> errorString }
  function run(form, checks) {
    var first = null, ok = true;
    Object.keys(checks).forEach(function (n) {
      var el = form.elements[n], p = form.querySelector('[data-err="' + n + '"]'); if (!el) return;
      var msg = checks[n](el.value || '');
      if (p) p.textContent = msg;
      el.classList.toggle('invalid', !!msg); el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg) { ok = false; if (!first) first = el; }
    });
    if (first) first.focus();
    return ok;
  }
  function mailto(subject, body) { return 'mailto:' + YH.config.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body); }
  function done(box, title, text, link) {
    box.innerHTML = '<div class="confirm-inline" role="status"><div class="confirm-check" aria-hidden="true">✓</div><h3 class="h3">' + title + '</h3><p>' + text + '</p>' +
      '<div class="notice"><strong>Heads up:</strong> this website has no backend, so nothing has been sent yet. Use the button below to send it from your email app, or call ' + YH.config.phone + '.</div>' +
      '<a class="btn btn-primary" href="' + link + '">Send by email</a></div>';
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  /* ---------------- Catering ---------------- */
  if (page === 'catering') {
    var chosen = 'party-spread';
    var pk = $('pkg-grid');
    function pkgRender() {
      pk.innerHTML = YH.catering.map(function (c) {
        return '<article class="card pkg' + (c.id === chosen ? ' selected' : '') + ' reveal" data-pkg="' + c.id + '" tabindex="0" role="radio" aria-checked="' + (c.id === chosen) + '">' +
          '<div class="pkg-top"><h3>' + E(c.name) + '</h3><span class="pkg-meta">' + c.pieces + ' · ' + c.serves + '</span></div>' +
          '<p class="pkg-price"><small>from</small> ' + YH.fmt(c.price) + '</p>' +
          '<ul class="check-list">' + c.items.map(function (i) { return '<li>' + E(i) + '</li>'; }).join('') + '</ul>' +
          '<span class="pkg-select">' + (c.id === chosen ? 'Selected ✓' : 'Select this package') + '</span></article>';
      }).join('');
      var sel = $('c-package'); if (sel) sel.value = YH.catering.filter(function (c) { return c.id === chosen; })[0].name;
      if (window.YH_reveal) YH_reveal();
    }
    function pick(e) { var a = e.target.closest('[data-pkg]'); if (!a) return; chosen = a.getAttribute('data-pkg'); pkgRender(); }
    pk.addEventListener('click', pick);
    pk.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } });
    pkgRender();

    $('quick-party').addEventListener('click', function () {
      Cart.add({ id: 'catering-party-spread', name: 'The Party Spread', unit: 12500, qty: 1, options: ['48 pieces', 'House flavor mix'], note: '', image: 'catering.png', link: 'catering.html' });
      Cart.open();
    });
    $('catering-form').addEventListener('submit', function (e) {
      e.preventDefault(); var f = e.target;
      var today = new Date(); today.setDate(today.getDate() + 2); var minDate = today.toISOString().slice(0, 10);
      var ok = run(f, {
        name: function (v) { return rules.required(v, 'your name'); }, email: rules.email, phone: rules.phone,
        date: function (v) { return !v ? 'Pick the event date.' : v < minDate ? 'We need at least 48 hours’ notice.' : ''; },
        guests: function (v) { var n = parseInt(v, 10); return n >= 1 && n <= 500 ? '' : 'Enter the number of guests (1–500).'; }
      });
      if (!ok) return;
      var v = function (n) { return f.elements[n].value.trim(); };
      var body = 'Catering quote request\nName: ' + v('name') + '\nEmail: ' + v('email') + '\nPhone: ' + v('phone') + '\nEvent date: ' + v('date') + '\nGuests: ' + v('guests') + '\nPackage: ' + v('package') + (v('notes') ? '\nNotes: ' + v('notes') : '');
      done($('catering-form-wrap'), 'Quote request ready', 'Thanks, ' + E(v('name').split(' ')[0]) + '. We’d reply within one business day.', mailto('Catering quote request', body));
    });
  }

  /* ---------------- Contact ---------------- */
  if (page === 'contact') {
    var sel = $('c-topic');
    sel.innerHTML = '<option value="">Choose a topic</option>' + YH.topics.map(function (t) { return '<option>' + E(t) + '</option>'; }).join('');
    $('contact-form').addEventListener('submit', function (e) {
      e.preventDefault(); var f = e.target;
      var ok = run(f, {
        name: function (v) { return rules.required(v, 'your name'); }, email: rules.email,
        topic: function (v) { return v ? '' : 'Choose a topic.'; },
        phone: function (v) { return v.trim() ? rules.phone(v) : ''; },
        message: rules.min(10, 'Tell us a little more (at least 10 characters).')
      });
      if (!ok) return;
      var v = function (n) { return f.elements[n].value.trim(); };
      var body = v('message') + '\n\n— ' + v('name') + '\n' + v('email') + (v('phone') ? '\n' + v('phone') : '');
      done($('contact-form-wrap'), 'Message ready', 'Thanks, ' + E(v('name').split(' ')[0]) + '. We read every message.', mailto(v('topic'), body));
    });
  }

  /* ---------------- Account ---------------- */
  if (page === 'account') {
    var get = function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
    var set = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
    var authBox = $('auth-box'), tab = 'login';

    function authRender() {
      var user = get('yh_user', null);
      if (user) {
        authBox.innerHTML = '<div class="welcome"><p class="welcome-hi">Hi, ' + E(user.name.split(' ')[0]) + '.</p><p>' + E(user.email) + '</p><button type="button" class="btn btn-ghost btn-sm" id="logout">Log out</button></div>';
        $('logout').addEventListener('click', function () { try { localStorage.removeItem('yh_user'); } catch (e) { } authRender(); });
        return;
      }
      authBox.innerHTML = '<div class="tabs" role="tablist"><button type="button" role="tab" class="tab' + (tab === 'login' ? ' active' : '') + '" data-tab="login" aria-selected="' + (tab === 'login') + '">Log in</button>' +
        '<button type="button" role="tab" class="tab' + (tab === 'signup' ? ' active' : '') + '" data-tab="signup" aria-selected="' + (tab === 'signup') + '">Sign up</button></div>' +
        '<form id="auth-form" novalidate>' +
        (tab === 'signup' ? '<div class="field"><label class="label" for="a-name">Full name</label><input id="a-name" name="name" autocomplete="name"><p class="err" data-err="name"></p></div>' : '') +
        '<div class="field"><label class="label" for="a-email">Email</label><input id="a-email" name="email" type="email" autocomplete="email"><p class="err" data-err="email"></p></div>' +
        '<div class="field"><label class="label" for="a-pass">Password</label><input id="a-pass" name="password" type="password" autocomplete="' + (tab === 'signup' ? 'new-password' : 'current-password') + '"><p class="err" data-err="password"></p></div>' +
        '<button class="btn btn-primary btn-block" type="submit">' + (tab === 'signup' ? 'Create account' : 'Log in') + '</button>' +
        '<p class="small demo-note">Demo accounts are saved only in this browser. Don’t use a password you use elsewhere.</p></form>';
      $('auth-form').addEventListener('submit', function (e) {
        e.preventDefault(); var f = e.target, checks = { email: rules.email, password: rules.min(8, 'Use at least 8 characters.') };
        if (tab === 'signup') checks.name = function (v) { return rules.required(v, 'your name'); };
        if (!run(f, checks)) return;
        var email = f.elements.email.value.trim().toLowerCase(), pass = f.elements.password.value, users = get('yh_users', {});
        if (tab === 'signup') {
          if (users[email]) { f.querySelector('[data-err="email"]').textContent = 'An account with this email already exists. Log in instead.'; return; }
          users[email] = { name: f.elements.name.value.trim(), pass: pass }; set('yh_users', users);
          set('yh_user', { name: users[email].name, email: email }); toast('Welcome to Crumbs rewards');
        } else {
          if (!users[email] || users[email].pass !== pass) { f.querySelector('[data-err="password"]').textContent = 'Email or password doesn’t match. New here? Use Sign up.'; return; }
          set('yh_user', { name: users[email].name, email: email }); toast('Logged in');
        }
        authRender();
      });
    }
    authBox.addEventListener('click', function (e) { var t = e.target.closest('[data-tab]'); if (!t) return; tab = t.getAttribute('data-tab'); authRender(); });
    authRender();

    // Gift cards
    var amt = 5000, gbox = $('gift-amounts'), gbtn = $('gift-add'), gmail = $('gift-email');
    function gRender() {
      gbox.innerHTML = YH.giftAmounts.map(function (a) { return '<button type="button" class="size-opt' + (a === amt ? ' active' : '') + '" data-amt="' + a + '" aria-pressed="' + (a === amt) + '"><span class="size-n">' + YH.fmt(a) + '</span></button>'; }).join('');
      gbtn.textContent = 'Add ' + YH.fmt(amt) + ' card to bag';
    }
    gbox.addEventListener('click', function (e) { var b = e.target.closest('[data-amt]'); if (!b) return; amt = parseInt(b.getAttribute('data-amt'), 10); gRender(); });
    gbtn.addEventListener('click', function () {
      var p = $('gift-err'), v = gmail.value.trim(), msg = rules.email(v);
      p.textContent = msg; gmail.classList.toggle('invalid', !!msg); if (msg) { gmail.focus(); return; }
      Cart.add({ id: 'gift-card-' + amt, name: 'Gift card', unit: amt, qty: 1, options: ['For ' + v], note: '', image: '', link: 'account.html#gift-cards' });
      gmail.value = ''; Cart.open();
    });
    gRender();

    // Rewards + orders
    var stamps = Math.min(10, parseInt(localStorage.getItem('yh_stamps') || '0', 10) || 0);
    $('stamp-text').textContent = stamps + ' of 10 stamps';
    $('stamp-dots').innerHTML = new Array(10).fill(0).map(function (_, i) { return '<span class="dot' + (i < stamps ? ' on' : '') + '"></span>'; }).join('');
    var orders = get('yh_orders', []), ol = $('orders-list');
    ol.innerHTML = orders.length ? orders.map(function (o) {
      return '<li class="order-row"><div><strong>' + E(o.id) + '</strong><small>' + new Date(o.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' + (o.mode === 'delivery' ? 'Delivery' : 'Pickup') + '</small>' +
        '<p>' + o.items.map(function (i) { return i.qty + '× ' + E(i.name); }).join(', ') + '</p></div><strong>' + YH.fmt(o.total) + '</strong></li>';
    }).join('') : '<li class="orders-empty">No orders yet. Your first one earns a stamp.</li>';
  }
})();
