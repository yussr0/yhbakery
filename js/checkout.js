/* ==========================================================================
   YH Bakery — checkout (SIMULATED: no payment is taken and nothing is transmitted)
   Steps: 1 Pickup/Delivery · 2 Timing · 3 Your details · 4 Payment · Summary · Confirmation
   ========================================================================== */
(function () {
  var root = document.getElementById('checkout-root'); if (!root) return;
  var st = { mode: 'pickup', pay: 'card' };
  var E = YH.esc;

  function totals() {
    var sub = Cart.subtotal();
    var fee = st.mode === 'delivery' && sub > 0 && sub < YH.config.freeDeliveryOver ? YH.config.deliveryFee : 0;
    return { sub: sub, fee: fee, total: sub + fee };
  }
  function tomorrow() { var d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); }

  function empty() {
    root.innerHTML = '<div class="empty-state"><h2 class="h2">Your bag is empty</h2><p>Add a few brownies first, then come back to check out.</p>' +
      '<a class="btn btn-primary" href="menu.html">Browse the menu</a> <a class="btn btn-ghost" href="build-a-box.html">Build a box</a></div>';
  }

  function summaryHTML() {
    var t = totals();
    return '<aside class="summary card" aria-label="Order summary"><h2 class="h3">Order summary</h2><ul class="sum-list">' +
      Cart.items().map(function (i) {
        return '<li><span class="sum-qty">' + i.qty + '×</span><span class="sum-name">' + E(i.name) +
          (i.options && i.options.length ? '<small>' + E(i.options.join(' · ')) + '</small>' : '') + (i.note ? '<small>Note: “' + E(i.note) + '”</small>' : '') +
          '</span><span>' + YH.fmt(i.unit * i.qty) + '</span></li>';
      }).join('') + '</ul>' +
      '<div class="sum-row"><span>Subtotal</span><span>' + YH.fmt(t.sub) + '</span></div>' +
      '<div class="sum-row"><span>' + (st.mode === 'delivery' ? 'Delivery' : 'Pickup') + '</span><span>' + (t.fee ? YH.fmt(t.fee) : 'Free') + '</span></div>' +
      '<div class="sum-row sum-total"><span>Total</span><strong>' + YH.fmt(t.total) + '</strong></div>' +
      (st.mode === 'delivery' && t.sub < YH.config.freeDeliveryOver ? '<p class="small">Add ' + YH.fmt(YH.config.freeDeliveryOver - t.sub) + ' more for free delivery.</p>' : '') +
      '<button type="submit" class="btn btn-primary btn-block" id="place-order">Place order</button>' +
      '<p class="small demo-note">Demo checkout: no payment is taken and nothing is sent to the bakery.</p></aside>';
  }

  function render() {
    var keep = {}; root.querySelectorAll('input,select,textarea').forEach(function (el) { if (el.name && el.type !== 'radio') keep[el.name] = el.value; });
    root.innerHTML = '<form id="checkout-form" class="checkout-grid" novalidate>' +
      '<div class="steps">' +
      '<section class="card step"><h2 class="step-h"><span class="step-n">1</span>Pickup or delivery</h2>' +
      '<div class="choice-row" role="radiogroup" aria-label="Pickup or delivery">' +
      choice('mode', 'pickup', 'Pickup', 'Collect from our kitchen. Free.') +
      choice('mode', 'delivery', 'Delivery', 'To your door. Free over ' + YH.fmt(YH.config.freeDeliveryOver) + '.') + '</div>' +
      '<div class="fields" id="addr-fields"' + (st.mode === 'delivery' ? '' : ' hidden') + '>' +
      field('address', 'Delivery address', 'text', 'Street, number, building') + field('city', 'City / commune', 'text', 'Algiers') + '</div></section>' +

      '<section class="card step"><h2 class="step-h"><span class="step-n">2</span>When</h2><div class="fields two">' +
      '<div class="field"><label class="label" for="f-date">Date</label><input id="f-date" name="date" type="date" min="' + tomorrow() + '" required><p class="err" data-err="date"></p><p class="hint">We need 24 hours’ notice.</p></div>' +
      '<div class="field"><label class="label" for="f-slot">Time slot</label><select id="f-slot" name="slot" required><option value="">Choose a time</option>' +
      YH.config.timeSlots.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select><p class="err" data-err="slot"></p></div></div></section>' +

      '<section class="card step"><h2 class="step-h"><span class="step-n">3</span>Your details</h2><div class="fields two">' +
      field('name', 'Full name', 'text', 'Amina Benali', 'name') + field('phone', 'Phone', 'tel', '0555 12 34 56', 'tel') + '</div>' +
      '<div class="fields">' + field('email', 'Email', 'email', 'you@example.com', 'email') +
      '<div class="field"><label class="label" for="f-notes">Order notes <small>(optional)</small></label><textarea id="f-notes" name="notes" rows="2" placeholder="Allergies, door code, anything we should know"></textarea></div></div></section>' +

      '<section class="card step"><h2 class="step-h"><span class="step-n">4</span>Payment</h2>' +
      '<div class="choice-row three" role="radiogroup" aria-label="Payment method">' +
      choice('pay', 'card', 'Card', 'Credit or debit card') + choice('pay', 'baridimob', 'BaridiMob', 'Pay from the BaridiMob app') + choice('pay', 'cash', 'Cash', 'Pay on ' + (st.mode === 'delivery' ? 'delivery' : 'pickup')) + '</div>' +
      '<div class="fields" id="pay-card"' + (st.pay === 'card' ? '' : ' hidden') + '>' +
      field('cardnum', 'Card number', 'text', '1234 5678 9012 3456', 'cc-number') +
      '<div class="fields two">' + field('exp', 'Expiry (MM/YY)', 'text', '08/28', 'cc-exp') + field('cvc', 'CVC', 'text', '123', 'cc-csc') + '</div></div>' +
      '<div class="fields" id="pay-baridi"' + (st.pay === 'baridimob' ? '' : ' hidden') + '>' + field('baridi', 'BaridiMob phone number', 'tel', '0555 12 34 56', 'tel') +
      '<p class="hint">You would approve the payment in your BaridiMob app.</p></div>' +
      '<p class="hint" id="pay-cash"' + (st.pay === 'cash' ? '' : ' hidden') + '>Pay in cash when you ' + (st.mode === 'delivery' ? 'receive' : 'collect') + ' your order.</p>' +
      '<p class="small demo-note">This checkout is a simulation. Don’t enter real card details.</p></section>' +
      '</div>' + summaryHTML() + '</form>';

    root.querySelectorAll('input,select,textarea').forEach(function (el) { if (el.name && keep[el.name] !== undefined && el.type !== 'radio') el.value = keep[el.name]; });
  }

  function choice(name, val, title, sub) {
    var on = st[name] === val;
    return '<label class="choice' + (on ? ' on' : '') + '"><input type="radio" name="' + name + '" value="' + val + '"' + (on ? ' checked' : '') + '><span class="choice-t">' + title + '</span><span class="choice-s">' + sub + '</span></label>';
  }
  function field(name, label, type, ph, ac) {
    return '<div class="field"><label class="label" for="f-' + name + '">' + label + '</label><input id="f-' + name + '" name="' + name + '" type="' + type + '" placeholder="' + ph + '"' + (ac ? ' autocomplete="' + ac + '"' : '') + '><p class="err" data-err="' + name + '"></p></div>';
  }

  function validate(f) {
    var errs = {}, v = function (n) { return (f.elements[n] ? f.elements[n].value : '').trim(); };
    if (st.mode === 'delivery') { if (v('address').length < 5) errs.address = 'Enter your delivery address.'; if (v('city').length < 2) errs.city = 'Enter your city or commune.'; }
    if (!v('date')) errs.date = 'Pick a date.'; else if (v('date') < tomorrow()) errs.date = 'Pick a date at least 24 hours from now.';
    if (!v('slot')) errs.slot = 'Choose a time slot.';
    if (v('name').length < 2) errs.name = 'Enter your full name.';
    var phoneOk = function (s) { s = s.replace(/[\s.\-]/g, ''); return /^(0|\+213)[5-7]\d{8}$/.test(s); };
    if (!phoneOk(v('phone'))) errs.phone = 'Enter a valid Algerian mobile number, e.g. 0555 12 34 56.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email'))) errs.email = 'Enter a valid email address.';
    if (st.pay === 'card') {
      var digits = v('cardnum').replace(/\s/g, '');
      if (!/^\d{16}$/.test(digits)) errs.cardnum = 'Enter a 16-digit card number.';
      var m = v('exp').match(/^(0[1-9]|1[0-2])\s*\/\s*(\d{2})$/);
      if (!m) errs.exp = 'Use MM/YY.'; else { var y = 2000 + parseInt(m[2], 10), mo = parseInt(m[1], 10), now = new Date(); if (y < now.getFullYear() || (y === now.getFullYear() && mo < now.getMonth() + 1)) errs.exp = 'This card has expired.'; }
      if (!/^\d{3,4}$/.test(v('cvc'))) errs.cvc = 'Enter the 3 or 4 digit code.';
    }
    if (st.pay === 'baridimob' && !phoneOk(v('baridi'))) errs.baridi = 'Enter the phone number linked to BaridiMob.';
    return errs;
  }

  function confirm(f) {
    var v = function (n) { return (f.elements[n] ? f.elements[n].value : '').trim(); };
    var t = totals(), num = 'YH-' + Math.floor(10000 + Math.random() * 90000);
    var payLabel = { card: 'Card', baridimob: 'BaridiMob', cash: 'Cash' }[st.pay];
    var order = { id: num, date: new Date().toISOString(), mode: st.mode, when: v('date') + ' · ' + v('slot'), pay: payLabel, total: t.total,
      items: Cart.items().map(function (i) { return { name: i.name, qty: i.qty, options: i.options, unit: i.unit }; }) };
    try {
      var all = JSON.parse(localStorage.getItem('yh_orders') || '[]'); all.unshift(order); localStorage.setItem('yh_orders', JSON.stringify(all.slice(0, 20)));
      localStorage.setItem('yh_stamps', String(Math.min(10, (parseInt(localStorage.getItem('yh_stamps') || '0', 10) || 0) + 1)));
    } catch (e) { }
    var lines = order.items.map(function (i) { return i.qty + 'x ' + i.name + (i.options.length ? ' (' + i.options.join(', ') + ')' : ''); });
    var body = 'Order ' + num + '\n' + lines.join('\n') + '\nTotal: ' + YH.fmt(t.total) + '\n' + (st.mode === 'delivery' ? 'Delivery to: ' + v('address') + ', ' + v('city') : 'Pickup') +
      '\nWhen: ' + order.when + '\nPayment: ' + payLabel + '\nName: ' + v('name') + '\nPhone: ' + v('phone') + '\nEmail: ' + v('email') + (v('notes') ? '\nNotes: ' + v('notes') : '');
    var mail = 'mailto:' + YH.config.email + '?subject=' + encodeURIComponent('Order ' + num) + '&body=' + encodeURIComponent(body);
    Cart.clear();
    root.innerHTML = '<div class="confirm card"><div class="confirm-check" aria-hidden="true">✓</div><h2 class="h2">Order recorded</h2>' +
      '<p class="confirm-num">Reference <strong>' + num + '</strong></p>' +
      '<p>' + (st.mode === 'delivery' ? 'Delivery' : 'Pickup') + ' · ' + E(order.when) + ' · ' + payLabel + ' · <strong>' + YH.fmt(t.total) + '</strong></p>' +
      '<ul class="sum-list">' + order.items.map(function (i) { return '<li><span class="sum-qty">' + i.qty + '×</span><span class="sum-name">' + E(i.name) + (i.options.length ? '<small>' + E(i.options.join(' · ')) + '</small>' : '') + '</span><span>' + YH.fmt(i.unit * i.qty) + '</span></li>'; }).join('') + '</ul>' +
      '<div class="notice"><strong>This is a demo.</strong> This site has no backend, so your order has not been sent and no payment was taken. To place it for real, email it to us or call ' + YH.config.phone + '.</div>' +
      '<div class="confirm-actions"><a class="btn btn-primary" href="' + mail + '">Email this order</a><a class="btn btn-ghost" href="account.html">View in your account</a><a class="btn btn-ghost" href="menu.html">Back to the menu</a></div></div>';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  root.addEventListener('change', function (e) {
    if (e.target.name === 'mode' || e.target.name === 'pay') { st[e.target.name] = e.target.value; render(); }
  });
  root.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, errs = validate(f), first = null;
    f.querySelectorAll('[data-err]').forEach(function (p) {
      var n = p.getAttribute('data-err'); p.textContent = errs[n] || '';
      var el = f.elements[n]; if (el) { el.classList.toggle('invalid', !!errs[n]); el.setAttribute('aria-invalid', errs[n] ? 'true' : 'false'); if (errs[n] && !first) first = el; }
    });
    if (first) { first.focus(); first.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    confirm(f);
  });
  document.addEventListener('cart:change', function () { if (root.querySelector('#checkout-form') && !Cart.count()) empty(); });

  if (!Cart.count()) empty(); else render();
})();
