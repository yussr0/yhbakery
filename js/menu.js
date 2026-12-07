/* YH Bakery — menu page: category filter, search, nut-free filter, sorting */
(function () {
  var grid = document.getElementById('menu-grid'); if (!grid) return;
  var params = new URLSearchParams(location.search);
  var state = { category: params.get('category') || 'all', q: params.get('q') || '', nutFree: params.get('nutfree') === '1', sort: 'featured' };
  if (!YH.categories.some(function (c) { return c.id === state.category; })) state.category = 'all';

  var tabs = document.getElementById('menu-tabs'), search = document.getElementById('menu-search'),
    nut = document.getElementById('nut-free'), sort = document.getElementById('menu-sort'), count = document.getElementById('menu-count');

  tabs.innerHTML = YH.categories.map(function (c) {
    return '<button type="button" class="chip" role="tab" data-cat="' + c.id + '">' + c.label + '</button>';
  }).join('');
  search.value = state.q; nut.checked = state.nutFree;

  function list() {
    var q = state.q.trim().toLowerCase();
    var out = YH.products.filter(function (p) {
      if (state.category !== 'all' && p.category !== state.category) return false;
      if (state.nutFree && p.nuts) return false;
      if (q && (p.name + ' ' + p.desc + ' ' + YH.catLabel(p.category)).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    if (state.sort === 'low') out.sort(function (a, b) { return a.price - b.price; });
    if (state.sort === 'high') out.sort(function (a, b) { return b.price - a.price; });
    if (state.sort === 'name') out.sort(function (a, b) { return a.name.localeCompare(b.name); });
    return out;
  }

  function render() {
    tabs.querySelectorAll('.chip').forEach(function (b) {
      var on = b.getAttribute('data-cat') === state.category;
      b.classList.toggle('active', on); b.setAttribute('aria-selected', String(on));
    });
    var out = list();
    count.textContent = out.length + (out.length === 1 ? ' item' : ' items');
    grid.innerHTML = out.length ? out.map(function (p) { return YH_UI.productCard(p); }).join('')
      : '<div class="empty-state"><h3>Nothing matches that.</h3><p>Try another category, clear the search, or turn off the nut-free filter.</p><button type="button" class="btn btn-primary" id="reset-filters">Reset filters</button></div>';
    var r = document.getElementById('reset-filters');
    if (r) r.addEventListener('click', function () { state.category = 'all'; state.q = ''; state.nutFree = false; search.value = ''; nut.checked = false; render(); });
    if (window.YH_reveal) YH_reveal();
  }

  tabs.addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; state.category = b.getAttribute('data-cat'); render(); });
  search.addEventListener('input', function () { state.q = search.value; render(); });
  nut.addEventListener('change', function () { state.nutFree = nut.checked; render(); });
  sort.addEventListener('change', function () { state.sort = sort.value; render(); });
  YH_UI.bindQuickAdd(grid);
  render();
})();
