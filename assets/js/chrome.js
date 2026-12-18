/* لمسة — shared chrome: header cart count, cart drawer, toast. */
(function () {
  'use strict';
  var L = window.Lamsa;
  var drawer = document.getElementById('cartDrawer');
  var overlay = document.getElementById('overlay');
  var body = document.getElementById('cartBody');
  var foot = document.getElementById('cartFoot');
  var countEls = document.querySelectorAll('[data-cart-count]');

  function money(n) { return L.money(n); }

  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove('is-on'); }, 2400);
  }
  window.lamsaToast = toast;

  function openCart() {
    if (!drawer) return;
    renderCart();
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    overlay.classList.add('is-open');
    document.body.classList.add('is-locked');
    var c = drawer.querySelector('.drawerClose');
    if (c) c.focus();
  }
  function closeCart() {
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    overlay.classList.remove('is-open');
    document.body.classList.remove('is-locked');
  }

  function renderCount() {
    var t = L.cartTotals();
    countEls.forEach(function (el) { el.textContent = t.count; });
  }

  function renderCart() {
    renderCount();
    if (!body) return;
    var c = L.getCatalog();
    var t = L.cartTotals(c);
    if (!t.lines.length) {
      body.innerHTML = '<div class="cartEmpty">السلة فاضية لسه.<br>اختار بوكيه أو هدية من <a class="linkUnder" href="shop.html">المتجر</a>.</div>';
      foot.innerHTML = '';
      return;
    }
    body.innerHTML = t.lines.map(function (l) {
      var note = l.free ? '<span class="small" style="color:var(--rose)">+' + l.free + ' هدية</span>' : '';
      return '<div class="lineItem" data-line="' + l.p.id + '">' +
        '<img src="' + L.esc(l.p.img) + '" alt="' + L.esc(l.p.name) + '" loading="lazy">' +
        '<div><b>' + L.esc(l.p.name) + '</b>' +
          '<div class="liPrice">' + money(l.unit) + ' × ' + l.qty + ' ' + note + '</div>' +
          '<div class="liQty"><button type="button" data-dec="' + l.p.id + '" aria-label="أنقص">−</button>' +
          '<output>' + l.qty + '</output>' +
          '<button type="button" data-inc="' + l.p.id + '" aria-label="زوّد">+</button></div>' +
        '</div>' +
        '<div style="text-align:end"><div class="price">' + money(l.total) + '</div>' +
        '<button type="button" class="liDel" data-del="' + l.p.id + '">امسح</button></div>' +
      '</div>';
    }).join('');

    var g = L.getGift();
    var today = new Date().toISOString().slice(0, 10);
    var occ = ['عيد ميلاد', 'زفاف أو خطوبة', 'مولود جديد', 'تهنئة ونجاح', 'شكر واعتذار', 'بدون مناسبة'];
    var zoneOpts = '<option value="">اختار المحافظة</option>' + L.zones(c).map(function (z) {
      return '<option value="' + L.esc(z.id) + '"' + (g.zone === z.id ? ' selected' : '') + '>' + L.esc(z.name) + ' — ' + money(z.price) + '</option>';
    }).join('');
    foot.innerHTML =
      '<div class="zonePick"><label>محافظة التوصيل<select id="gZone">' + zoneOpts + '</select></label>' +
        '<span class="small">' + (t.zone
          ? 'التوصيل لـ' + L.esc(t.zone.name) + ' (' + L.esc(t.zone.eta) + ') بيتحسب في الإجمالي.'
          : 'اختار المحافظة عشان رسوم التوصيل تتحسب في الإجمالي وفي رسالة الواتساب.') + '</span></div>' +
      '<details class="giftBox"' + (g.message || g.date || g.occasion || g.recipient ? ' open' : '') + '>' +
        '<summary>تفاصيل الهدية <span class="small">(اختياري)</span></summary>' +
        '<div class="giftGrid">' +
          '<label>المناسبة<select id="gOcc">' + occ.map(function (o) {
            return '<option' + (g.occasion === o ? ' selected' : '') + '>' + o + '</option>';
          }).join('') + '</select></label>' +
          '<label>الكارت من<input id="gFrom" type="text" maxlength="40" placeholder="اسمك" value="' + L.esc(g.sender || '') + '"></label>' +
          '<label>اسم المستلم<input id="gRec" type="text" maxlength="40" placeholder="اسم اللي هتوصله" value="' + L.esc(g.recipient || '') + '"></label>' +
          '<label>تليفون المستلم <span class="small">(اختياري)</span><input id="gRecPhone" type="tel" inputmode="tel" maxlength="20" placeholder="01xxxxxxxxx" value="' + L.esc(g.recipientPhone || '') + '"></label>' +
          '<label class="gFull">رسالة الكارت<textarea id="gMsg" maxlength="220" placeholder="اكتب اللي عايز يتكتب على الكارت بإيدينا">' + L.esc(g.message || '') + '</textarea></label>' +
          '<label>تاريخ التسليم<input id="gDate" type="date" min="' + today + '" value="' + L.esc(g.date || '') + '"></label>' +
          '<label>وقت التسليم<select id="gSlot">' + ['الصبح (10 – 2)', 'بعد الضهر (2 – 6)', 'بالليل (6 – 10)'].map(function (o) {
            return '<option' + (g.slot === o ? ' selected' : '') + '>' + o + '</option>';
          }).join('') + '</select></label>' +
        '</div>' +
      '</details>' +
      '<div class="sumRow"><span>الإجمالي قبل التوصيل</span><span class="num">' + money(t.subtotal) + '</span></div>' +
      (t.saved > 0 ? '<div class="sumRow sumRow--save"><span>وفّرت</span><span class="num">− ' + money(t.saved) + '</span></div>' : '') +
      '<div class="sumRow"><span>التوصيل' + (t.zone ? ' · ' + L.esc(t.zone.name) : '') + '</span><span class="num">' + (t.zone ? money(t.shipping) : 'بيتحسب بعد اختيار المحافظة') + '</span></div>' +
      '<div class="sumRow sumRow--total"><span>الإجمالي</span><span class="num">' + money(t.total) + '</span></div>' +
      '<p class="note">' + L.esc(c.settings.deliveryNote) + '</p>' +
      '<a class="btn btn--wa btn--block" href="' + L.waLink(L.orderMessage(c), c) + '" target="_blank" rel="noopener">إرسال الطلب على واتساب</a>' +
      '<button type="button" class="btn btn--ghost btn--sm btn--block" data-clear>تفضي السلة</button>';
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-cart-open],[data-cart-close],[data-inc],[data-dec],[data-del],[data-clear]') : null;
    if (!t) return;
    if (t.hasAttribute('data-cart-open')) { e.preventDefault(); renderCart(); openCart(); return; }
    if (t.hasAttribute('data-cart-close')) { e.preventDefault(); closeCart(); return; }
    if (t.hasAttribute('data-inc')) { var id1 = t.getAttribute('data-inc'); var l1 = L.getCart().filter(function (x) { return x.id === id1; })[0]; L.setQty(id1, (l1 ? l1.qty : 0) + 1); renderCart(); return; }
    if (t.hasAttribute('data-dec')) { var id2 = t.getAttribute('data-dec'); var l2 = L.getCart().filter(function (x) { return x.id === id2; })[0]; L.setQty(id2, (l2 ? l2.qty : 0) - 1); renderCart(); return; }
    if (t.hasAttribute('data-del')) { L.removeFromCart(t.getAttribute('data-del')); renderCart(); return; }
    if (t.hasAttribute('data-clear')) { L.clearCart(); renderCart(); toast('السلة اتفضّت'); return; }
  });

  document.addEventListener('change', function (e) {
    var id = e.target && e.target.id;
    if (!id || id.charAt(0) !== 'g') return;
    var g = L.getGift();
    if (id === 'gMsg') g.message = e.target.value.trim();
    if (id === 'gFrom') g.sender = e.target.value.trim();
    if (id === 'gRec') g.recipient = e.target.value.trim();
    if (id === 'gRecPhone') g.recipientPhone = e.target.value.trim();
    if (id === 'gOcc') g.occasion = e.target.value;
    if (id === 'gDate') g.date = e.target.value;
    if (id === 'gSlot') g.slot = e.target.value;
    if (id === 'gZone') g.zone = e.target.value;
    L.setGift(g);
    if (id === 'gZone') { renderCart(); return; }
    var a = document.querySelector('#cartFoot a.btn--wa');
    if (a) a.href = L.waLink(L.orderMessage(L.getCatalog()), L.getCatalog());
  });

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeCart(); });
  document.addEventListener('cart:change', function () { renderCount(); if (drawer && drawer.classList.contains('is-open')) renderCart(); });
  if (document.readyState !== 'loading') renderCount();
  else document.addEventListener('DOMContentLoaded', renderCount);

  window.lamsaCart = { open: openCart, close: closeCart, render: renderCart };

  /* ---------- جدول الشحن في صفحة التواصل ---------- */
  (function shipTable() {
    var box = document.querySelector('[data-ship-table]');
    if (!box) return;
    var c = L.getCatalog();
    var list = L.zones(c);
    if (!list.length) { box.innerHTML = ''; return; }
    box.innerHTML = '<table><thead><tr><th>المحافظة</th><th>الرسوم</th><th>المدة</th></tr></thead><tbody>' +
      list.map(function (z) {
        return '<tr><td><b>' + L.esc(z.name) + '</b>' + (z.note ? '<small>' + L.esc(z.note) + '</small>' : '') + '</td>' +
          '<td>' + L.money(z.price) + '</td><td>' + L.esc(z.eta) + '</td></tr>';
      }).join('') + '</tbody></table>';
  })();

})();
