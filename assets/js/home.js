/* لمسة — home page rendering */
(function () {
  'use strict';
  var L = window.Lamsa;
  var c = L.getCatalog();

  var catGrid = document.getElementById('catGrid');
  if (catGrid) {
    catGrid.innerHTML = L.categories(c).map(function (cat) {
      var n = L.products(c, cat.id).length;
      return '<a class="catCard" href="shop.html?cat=' + encodeURIComponent(cat.id) + '">' +
        '<b>' + L.esc(cat.name) + '</b>' +
        '<span>' + n + ' منتج</span>' +
        '<span class="catArrow" aria-hidden="true">←</span></a>';
    }).join('');
  }

  var feat = document.getElementById('featuredGrid');
  if (feat) {
    var picks = [];
    L.categories(c).forEach(function (cat) {
      var first = L.products(c, cat.id)[0];
      if (first) picks.push(first);
    });
    if (picks.length < 4) {
      L.products(c).forEach(function (p) { if (picks.length < 4 && picks.indexOf(p) === -1) picks.push(p); });
    }
    feat.innerHTML = picks.slice(0, 4).map(function (p) { return L.cardHTML(p, c); }).join('');
  }

  var offWrap = document.getElementById('offersList');
  var offSec = document.getElementById('offersSection');
  if (offWrap && offSec) {
    var lines = [];
    c.offers.forEach(function (o) {
      if (!o.active) return;
      if (o.type === 'product') {
        var p = L.byId(o.target, c);
        if (p) lines.push({ t: 'خصم ' + o.percent + '٪', d: p.name, href: 'product.html?id=' + encodeURIComponent(p.id) });
      } else if (o.type === 'category') {
        lines.push({ t: 'خصم ' + o.percent + '٪', d: 'على كل ' + L.catName(o.target, c), href: 'shop.html?cat=' + encodeURIComponent(o.target) });
      } else if (o.type === 'bogo') {
        var b = L.byId(o.target, c);
        if (b) lines.push({ t: 'اشتري ٢ والتالت هدية', d: b.name, href: 'product.html?id=' + encodeURIComponent(b.id) });
      }
    });
    if (lines.length) {
      offSec.hidden = false;
      offWrap.innerHTML = lines.map(function (l) {
        return '<a class="offerLine" href="' + l.href + '"><span class="tag">' + L.esc(l.t) + '</span><span>' + L.esc(l.d) + '</span><span class="catArrow" aria-hidden="true">←</span></a>';
      }).join('');
    }
  }
})();
