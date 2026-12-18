/* لمسة — shop page: category filter + product grid */
(function () {
  'use strict';
  var L = window.Lamsa;
  var c = L.getCatalog();
  var filters = document.getElementById('filters');
  var grid = document.getElementById('shopGrid');
  var resultLine = document.getElementById('resultLine');
  if (!grid) return;

  function param() {
    var m = /[?&]cat=([^&]+)/.exec(location.search);
    return m ? decodeURIComponent(m[1]) : 'all';
  }
  function valid(id) {
    return id === 'all' || c.categories.some(function (x) { return x.id === id; });
  }
  function render(catId) {
    if (!valid(catId)) catId = 'all';
    var list = L.products(c, catId);
    grid.innerHTML = list.length
      ? list.map(function (p) { return L.cardHTML(p, c); }).join('')
      : '<div class="empty" style="grid-column:1/-1">مفيش منتجات في القسم ده لسه. <a class="linkUnder" href="shop.html">شوف كل حاجة</a></div>';
    if (resultLine) {
      resultLine.textContent = (catId === 'all' ? 'كل المنتجات' : L.catName(catId, c)) + ' — ' + list.length + ' منتج';
    }
    if (filters) {
      Array.prototype.forEach.call(filters.querySelectorAll('.chip'), function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-cat') === catId ? 'true' : 'false');
      });
    }
    var h1 = document.getElementById('shopTitle');
    if (h1) h1.textContent = catId === 'all' ? 'كل اللي عندنا' : L.catName(catId, c);
    document.title = (catId === 'all' ? 'المتجر' : L.catName(catId, c)) + ' — لمسة ورد وهدايا';
  }

  if (filters) {
    var chips = ['<button type="button" class="chip" data-cat="all" aria-pressed="false">الكل</button>'];
    L.categories(c).forEach(function (cat) {
      chips.push('<button type="button" class="chip" data-cat="' + L.esc(cat.id) + '" aria-pressed="false">' + L.esc(cat.name) + '</button>');
    });
    filters.innerHTML = chips.join('');
    filters.addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      var id = b.getAttribute('data-cat');
      var url = id === 'all' ? 'shop.html' : 'shop.html?cat=' + encodeURIComponent(id);
      history.replaceState(null, '', url);
      render(id);
    });
  }
  window.addEventListener('popstate', function () { render(param()); });
  render(param());
})();
