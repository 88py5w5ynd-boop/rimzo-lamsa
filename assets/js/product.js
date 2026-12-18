/* لمسة — single product page */
(function () {
  'use strict';
  var L = window.Lamsa;
  var c = L.getCatalog();
  var id = (/[?&]id=([^&]+)/.exec(location.search) || [])[1];
  id = id ? decodeURIComponent(id) : '';
  var p = L.byId(id, c);
  var root = document.getElementById('pdRoot');
  if (!root) return;

  if (!p) {
    document.title = 'المنتج مش موجود — لمسة';
      root.innerHTML = '<div class="empty" style="padding:50px 20px">المنتج ده مش موجود أو اتشال من المتجر.<br><a class="linkUnder" href="shop.html">ارجع للمتجر</a></div>';
    return;
  }

  document.title = p.name + ' — لمسة ورد وهدايا';
  var d = L.discountFor(p, c);
  var price = L.priceOf(p, c);
  var badge = L.offerLabel(p, c);
  var catN = L.catName(p.cat, c);
  var s = c.settings;
  var g = L.getGift();
  var bItems = L.bundleItems(p, c);
  var bSum = L.bundleSum(p, c);
  var bundleBox = bItems.length
    ? '<div class="bundleBox"><b>الباكدج فيه:</b><ul>' + bItems.map(function (it) {
        return '<li><span>' + L.esc(it.product.name) + ' × ' + it.qty + '</span><span>' + L.money(it.product.price * it.qty) + '</span></li>';
      }).join('') + '</ul>' +
      '<p class="small">لو طلبتهم لوحدهم: <s>' + L.money(bSum) + '</s> — مع الباكدج بتوفر ' + L.money(Math.max(0, bSum - price)) + '</p></div>'
    : '';

  root.innerHTML =
    '<nav class="crumbs" aria-label="مسار الصفحة"><a href="index.html">الرئيسية</a><span>/</span>' +
    '<a href="shop.html">المتجر</a><span>/</span><a href="shop.html?cat=' + encodeURIComponent(p.cat) + '">' + L.esc(catN) + '</a>' +
    '<span>/</span><span>' + L.esc(p.name) + '</span></nav>' +
    '<div class="pd">' +
      '<div class="pdMedia">' + (badge ? '<span class="badge ' + badge.cls + '">' + L.esc(badge.text) + '</span>' : '') +
        '<img src="' + L.esc(p.img) + '" alt="' + L.esc(p.name) + '" width="800" height="1000"></div>' +
      '<div class="pdInfo">' +
        '<span class="eyebrow">' + L.esc(catN) + '</span>' +
        '<h1 class="pdTitle">' + L.esc(p.name) + '</h1>' +
        '<div class="pdPrice"><span class="price">' + L.money(price) + '</span>' +
          ((d.percent > 0 || bSum > price) ? '<s class="small">' + L.money(bSum > price ? bSum : p.price) + '</s>' : '') + '</div>' +
        '<p class="pdDesc">' + L.esc(p.desc) + '</p>' +
        bundleBox +
        '<details class="giftBox" id="pdGift"><summary>بيانات الهدية: المرسل والمستلم</summary>' +
          '<div class="giftGrid">' +
            '<label>اسمك (المرسل)<input id="pdFrom" type="text" maxlength="40" placeholder="اسمك" value="' + L.esc(g.sender || '') + '"></label>' +
            '<label>اسم المستلم<input id="pdRec" type="text" maxlength="40" placeholder="اسم اللي هتوصله" value="' + L.esc(g.recipient || '') + '"></label>' +
            '<label>تليفون المستلم <span class="small">(اختياري)</span><input id="pdRecPhone" type="tel" inputmode="tel" maxlength="20" placeholder="01xxxxxxxxx" value="' + L.esc(g.recipientPhone || '') + '"></label>' +
          '</div>' +
          '<p class="small" style="margin-top:6px">البيانات دي بتتحفظ وتلاقيها في السلة وفي رسالة الطلب.</p>' +
        '</details>' +
        '<ul class="pdSpecs">' +
          '<li><b>التوصيل</b><span>' + L.esc(s.deliveryNote) + '</span></li>' +
          '<li><b>التغليف</b><span>تغليف هدية مجاني، وكارت إهداء بنكتبه بإيدينا بالرسالة اللي تبعتها.</span></li>' +
          '<li><b>الطلب</b><span>بتضيفه للسلة وتكمّل على واتساب، وإحنا بنأكد معاك التفاصيل.</span></li>' +
        '</ul>' +
        '<div class="qtyRow"><div class="qty"><button type="button" id="qMinus" aria-label="أنقص">−</button>' +
          '<output id="qVal" aria-live="polite">1</output>' +
          '<button type="button" id="qPlus" aria-label="زوّد">+</button></div>' +
          '<span class="small">أقصى كمية 99</span></div>' +
        '<div class="pdActions">' +
          '<button type="button" class="btn" id="addBtn">ضيفه لسلة الطلب</button>' +
          '<a class="btn btn--ghost" id="waBtn" href="' + L.waLink('مرحبًا، عايز أطلب: ' + p.name + ' — ' + L.money(price), c) + '" target="_blank" rel="noopener">اسأل عنه على واتساب</a>' +
        '</div>' +
        '<div class="trustRow"><span>دفع عند الاستلام</span><span>استبدال لو الورد وصل مش زي الصورة</span><span>تغليف وكارت مجانًا</span></div>' +
        '<p class="note">الأرقام والصور هنا بيانات مبدئية، وبتتغير من لوحة الإدارة.</p>' +
      '</div>' +
    '</div>' +
    '<section class="section section--tight"><div class="secHead"><span class="secIndex">تقييمات</span><h2>اللي اشتروه قالوا إيه</h2>' +
      '<div class="rating" id="pdRating"></div></div>' +
      '<div class="reviews" id="pdReviews"></div>' +
      '<p class="note">التقييمات دي نصوص تجريبية للعرض — الأسماء والتواريخ مبدئية، وبتتغير من لوحة الإدارة.</p></section>' +
    '<section class="section section--tight"><div class="secHead secHead--row"><div><span class="eyebrow">من نفس القسم</span>' +
      '<h2>ممكن يعجبك كمان</h2></div><a class="linkUnder small" href="shop.html?cat=' + encodeURIComponent(p.cat) + '">كل ' + L.esc(catN) + '</a></div>' +
      '<div class="grid" id="relGrid"></div></section>';

  var qty = 1;
  var qVal = document.getElementById('qVal');
  function setQty(n) { qty = Math.min(99, Math.max(1, n)); qVal.textContent = qty; }
  document.getElementById('qMinus').addEventListener('click', function () { setQty(qty - 1); });
  document.getElementById('qPlus').addEventListener('click', function () { setQty(qty + 1); });
  document.getElementById('addBtn').addEventListener('click', function () {
    L.addToCart(p.id, qty);
    if (window.lamsaToast) window.lamsaToast('اتضاف للسلة');
    if (window.lamsaCart) window.lamsaCart.open();
  });

  /* تقييمات من البيانات */
  var rvs = L.reviews(p.id, c);
  var revBox = document.getElementById('pdReviews');
  var rating = document.getElementById('pdRating');
  if (rvs.length) {
    var avg = rvs.reduce(function (a, r) { return a + (Number(r.stars) || 5); }, 0) / rvs.length;
    if (rating) rating.innerHTML = '<b>' + (Math.round(avg * 10) / 10) + '</b><span class="stars">★★★★★</span><span class="small">من ' + rvs.length + ' تقييم</span>';
    revBox.innerHTML = rvs.map(function (r) {
      var st = '';
      for (var i = 0; i < 5; i++) st += i < r.stars ? '★' : '☆';
      return '<article class="review"><div class="stars">' + st + '</div><b>' + L.esc(r.name) + '</b>' +
        '<span class="small">' + L.esc(r.date || '') + '</span><p>' + L.esc(r.text) + '</p></article>';
    }).join('');
  } else {
    var rs = document.getElementById('pdReviews');
    if (rs && rs.closest('section')) rs.closest('section').hidden = true;
  }

  /* بيانات الهدية من صفحة المنتج */
  [['pdFrom', 'sender'], ['pdRec', 'recipient'], ['pdRecPhone', 'recipientPhone']].forEach(function (pair) {
    var el = document.getElementById(pair[0]);
    if (!el) return;
    el.addEventListener('change', function () {
      var gg = L.getGift();
      gg[pair[1]] = el.value.trim();
      L.setGift(gg);
    });
  });

  var rel = L.products(c, p.cat).filter(function (x) { return x.id !== p.id; }).slice(0, 3);
  if (!rel.length) rel = L.products(c).filter(function (x) { return x.id !== p.id; }).slice(0, 3);
  document.getElementById('relGrid').innerHTML = rel.map(function (x) { return L.cardHTML(x, c); }).join('');

  /* شريط شراء سفلي على الموبايل */
  (function stickyBar() {
    var pr = L.priceOf(p, c);
    var bar = document.createElement('div');
    bar.className = 'stickyBuy';
    bar.innerHTML = '<span class="sbPrice">' + L.money(pr) + '</span><button type="button" class="btn">أضف للسلة</button>';
    document.body.appendChild(bar);
    bar.querySelector('button').addEventListener('click', function () {
      L.addToCart(p.id, 1);
      if (window.lamsaToast) window.lamsaToast('تمت الإضافة للسلة');
    });
    window.addEventListener('scroll', function () { bar.classList.toggle('on', window.scrollY > 300); }, { passive: true });
  })();
})();
