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

  /* ---------- هدية في دقيقة ---------- */
  var quizForm = document.getElementById('quizForm');
  if (quizForm) {
    var audSel = document.getElementById('qAud');
    var catSel = document.getElementById('qCat');
    var budSel = document.getElementById('qBud');
    var out = document.getElementById('quizOut');

    audSel.innerHTML = '<option value="">مش مهم</option>' + (c.audiences || []).map(function (a) {
      return '<option value="' + L.esc(a.id) + '">' + L.esc(a.name) + '</option>';
    }).join('');
    catSel.innerHTML = '<option value="">أي مناسبة</option>' + L.categories(c).map(function (cat) {
      return '<option value="' + L.esc(cat.id) + '">' + L.esc(cat.name) + '</option>';
    }).join('');

    var prices = L.products(c).map(function (p) { return L.priceOf(p, c); }).sort(function (a, b) { return a - b; });
    var bands = [];
    if (prices.length) {
      var b1 = Math.round(prices[Math.floor((prices.length - 1) / 3)] / 10) * 10;
      var b2 = Math.round(prices[Math.floor((prices.length - 1) * 2 / 3)] / 10) * 10;
      if (b2 <= b1) b2 = b1 + 10;
      if (prices[0] === prices[prices.length - 1]) {
        bands = [{ id: 'b1', label: 'أي ميزانية' }];
      } else {
        bands = [
          { id: 'b1', label: 'لحد ' + L.money(b1), max: b1 },
          { id: 'b2', label: L.money(b1 + 1) + ' – ' + L.money(b2), min: b1, max: b2 },
          { id: 'b3', label: 'أكتر من ' + L.money(b2), min: b2 }
        ];
      }
    }
    budSel.innerHTML = '<option value="">أي ميزانية</option>' + bands.map(function (b) {
      return '<option value="' + b.id + '">' + L.esc(b.label) + '</option>';
    }).join('');

    function inBand(p, band) {
      if (!band || (band.min == null && band.max == null)) return true;
      var f = L.priceOf(p, c);
      if (band.min != null && f <= band.min) return false;
      if (band.max != null && f > band.max) return false;
      return true;
    }

    function run() {
      var aud = audSel.value, cat = catSel.value;
      var band = bands.filter(function (b) { return b.id === budSel.value; })[0] || null;
      var pool = L.products(c, cat || 'all');
      var list = pool.filter(function (p) {
        if (aud && (p.audience || []).indexOf(aud) < 0) return false;
        return inBand(p, band);
      });
      var note = '';
      if (!list.length && aud) {
        list = pool.filter(function (p) { return inBand(p, band); });
        note = 'مفيش حاجة مناسبة للمستلم ده في الميزانية دي، فجبنالك أقرب اختيارات.';
      }
      if (!list.length && band) {
        list = pool.filter(function (p) { return !aud || (p.audience || []).indexOf(aud) > -1; });
        note = 'الميزانية دي ملهاش اختيار جاهز، فجبنالك أقرب حاجة في نفس المناسبة.';
      }
      if (!list.length) list = L.products(c).slice(0, 3);

      list = list.slice().sort(function (a, b) {
        var ab = (a.bundle && a.bundle.length) ? 0 : 1, bb = (b.bundle && b.bundle.length) ? 0 : 1;
        if (ab !== bb) return ab - bb;
        return L.priceOf(a, c) - L.priceOf(b, c);
      }).slice(0, 3);

      out.innerHTML = (note ? '<p class="note">' + L.esc(note) + '</p>' : '') +
        '<div class="quizList">' + list.map(function (p) {
          var price = L.priceOf(p, c);
          var bSum = L.bundleSum(p, c);
          return '<article class="quizCard">' +
            '<img src="' + L.esc(p.img) + '" alt="' + L.esc(p.name) + '" loading="lazy">' +
            '<div><b>' + L.esc(p.name) + '</b>' +
              '<span class="small">' + L.esc(L.catName(p.cat, c)) + '</span>' +
              '<span class="price">' + L.money(price) + (bSum > price ? ' <s class="small">' + L.money(bSum) + '</s>' : '') + '</span>' +
            '</div>' +
            '<a class="btn btn--sm" href="product.html?id=' + encodeURIComponent(p.id) + '">اطلب</a>' +
          '</article>';
        }).join('') + '</div>';
      out.hidden = false;
    }

    quizForm.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    [audSel, catSel, budSel].forEach(function (s) { s.addEventListener('change', run); });
  }

  /* ---------- تقييمات ---------- */
  var revGrid = document.getElementById('reviewsGrid');
  if (revGrid) {
    var rv = L.reviews('', c).slice(0, 3);
    revGrid.innerHTML = rv.length ? '<div class="reviews">' + rv.map(function (r) {
      var st = '';
      for (var i = 0; i < 5; i++) st += i < r.stars ? '★' : '☆';
      return '<article class="review"><div class="stars">' + st + '</div>' +
        '<b>' + L.esc(r.name) + '</b><span class="small">' + L.esc(r.date || '') + '</span>' +
        '<p>' + L.esc(r.text) + '</p></article>';
    }).join('') + '</div>' : '<div class="empty">مفيش تقييمات لسه.</div>';
  }

})();
