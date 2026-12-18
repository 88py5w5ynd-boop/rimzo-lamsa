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
          (d.percent > 0 ? '<s class="small">' + L.money(p.price) + '</s>' : '') + '</div>' +
        '<p class="pdDesc">' + L.esc(p.desc) + '</p>' +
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
      '<div class="rating"><b>4.8</b><span class="stars">★★★★★</span><span class="small">من 27 تقييم</span></div></div>' +
      '<div class="reviews">' +
        '<article class="review"><div class="stars">★★★★★</div><b>منة ع.</b><span class="small">قبل 3 أسابيع</span>' +
          '<p>البوكيه وصل زي الصورة بالظبط، والكارت كان مكتوب بخط حلو. التوصيل كان قبل الميعاد.</p></article>' +
        '<article class="review"><div class="stars">★★★★☆</div><b>أحمد س.</b><span class="small">قبل شهر</span>' +
          '<p>الورد فتح تاني يوم كمان، وده اللي خلاني أطلب تاني. بس كان نفسي يبقى فيه اختيار أكتر في الورق.</p></article>' +
      '</div></section>' +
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

  var rel = L.products(c, p.cat).filter(function (x) { return x.id !== p.id; }).slice(0, 3);
  if (!rel.length) rel = L.products(c).filter(function (x) { return x.id !== p.id; }).slice(0, 3);
  document.getElementById('relGrid').innerHTML = rel.map(function (x) { return L.cardHTML(x, c); }).join('');
})();
