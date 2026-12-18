/* لمسة — data layer: catalog, offers, cart, helpers.
   Everything lives in localStorage so the shop owner can edit from admin.html. */
(function (global) {
  'use strict';

  var CATALOG_KEY = 'lamsa.catalog.v1';
  var CART_KEY = 'lamsa.cart.v1';
  var GIFT_KEY = 'lamsa.gift.v1';

  var DEFAULT_CATALOG = {
    version: 1,
    settings: {
      shopName: 'لمسة',
      tagline: 'ورد وهدايا',
      phone: '0100 0000 0000',
      whatsapp: '201000000000',
      address: 'شارع التحرير، الدقي، الجيزة',
      city: 'الجيزة',
      deliveryNote: 'توصيل في الدقي والمهندسين والعجوزة وباقي الجيزة. الطلبات قبل ٥ العصر بتوصل نفس اليوم.',
      adminHash: '7552857d'
    },
    categories: [
      { id: 'bouquets', name: 'بوكيهات ورد', order: 1 },
      { id: 'choco',    name: 'شوكولاتة',    order: 2 },
      { id: 'gifts',    name: 'هدايا صغيرة', order: 3 },
      { id: 'dried',    name: 'ورد مجفف ومزهريات', order: 4 }
    ],
    products: [
      { id: 'p1',  name: 'بوكيه «بداية»', desc: 'سبع وردات بلدي أحمر، ملفوفة بورق كرافت ومربوطة بشريطة حرير. أول هدية تنفع لأي مناسبة.', price: 450, cat: 'bouquets', img: 'assets/img/bouquet-red.svg', order: 1 },
      { id: 'p2',  name: 'بوكيه «جوري»', desc: 'ورد جوري وردي مع وردة كريمي، عطر قوي بيفضل معاه أسبوع لو اتقص كل يومين.', price: 520, cat: 'bouquets', img: 'assets/img/bouquet-pink.svg', order: 2 },
      { id: 'p3',  name: 'بوكيه «أبيض هادي»', desc: 'ورد أبيض وكريمي بتغليف بيج، مناسب للتهاني والزيارات الرسمية.', price: 380, cat: 'bouquets', img: 'assets/img/bouquet-white.svg', order: 3 },
      { id: 'p4',  name: 'بوكيه «موسم»', desc: 'خليط من الورد الموسمي بألوان السنة، بيتغير شكله حسب المتاح في اليوم.', price: 600, cat: 'bouquets', img: 'assets/img/bouquet-mixed.svg', order: 4 },
      { id: 'p5',  name: 'صندوق شوكولاتة ١٦ قطعة', desc: 'شوكولاتة بلجيكي حشو براليه وبندق، في صندوق خشب بغطا ذهبي.', price: 320, cat: 'choco', img: 'assets/img/choco-box.svg', order: 1 },
      { id: 'p6',  name: 'شوكولاتة ووردة', desc: 'صندوق شوكولاتة صغير مع وردة حمراء، أسهل هدية سريعة ومش مكلفة.', price: 240, cat: 'choco', img: 'assets/img/choco-rose.svg', order: 2 },
      { id: 'p7',  name: 'علبة هدية: شمعة وكارت', desc: 'شمعة فانيليا في برطمان، مع كارت إهداء بنكتبه بإيدينا بالرسالة اللي تبعتها.', price: 190, cat: 'gifts', img: 'assets/img/gift-candle.svg', order: 1 },
      { id: 'p8',  name: 'كوب سيراميك وشوكولاتة', desc: 'كوب سيراميك بلون بيج، جواه شوكولاتة ساخنة وقطع شوكولاتة صغيرة.', price: 220, cat: 'gifts', img: 'assets/img/gift-mug.svg', order: 2 },
      { id: 'p9',  name: 'مزهرية فخار وورد مجفف', desc: 'مزهرية فخار صغيرة معمولة بإيد، مع باقة ورد مجفف بتعيش سنة كاملة.', price: 340, cat: 'dried', img: 'assets/img/vase-dried.svg', order: 1 },
      { id: 'p10', name: 'باقة ورد مجفف «لاست»', desc: 'ورد مجفف طبيعي مربوط بالخيش، بيتعلق على الحيطة أو يتحط في مزهرية.', price: 260, cat: 'dried', img: 'assets/img/dried-bunch.svg', order: 2 }
    ],
    offers: [
      { id: 'o1', type: 'product',  target: 'p3',  percent: 15, active: true },
      { id: 'o2', type: 'bogo',     target: 'p7',  percent: 0,  active: true },
      { id: 'o3', type: 'category', target: 'choco', percent: 10, active: false }
    ]
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function hash(str) {
    var h = 5381;
    for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    return h.toString(16);
  }

  function getCatalog() {
    try {
      var raw = localStorage.getItem(CATALOG_KEY);
      if (!raw) return clone(DEFAULT_CATALOG);
      var c = JSON.parse(raw);
      if (!c || !Array.isArray(c.products) || !Array.isArray(c.categories)) return clone(DEFAULT_CATALOG);
      c.offers = Array.isArray(c.offers) ? c.offers : [];
      c.settings = Object.assign({}, DEFAULT_CATALOG.settings, c.settings || {});
      return c;
    } catch (e) { return clone(DEFAULT_CATALOG); }
  }
  function saveCatalog(c) { localStorage.setItem(CATALOG_KEY, JSON.stringify(c)); }
  function resetCatalog() { localStorage.removeItem(CATALOG_KEY); }

  function categories(c) {
    return (c || getCatalog()).categories.slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  }
  function catName(id, c) {
    var found = (c || getCatalog()).categories.filter(function (x) { return x.id === id; })[0];
    return found ? found.name : 'منتجات';
  }
  function products(c, catId) {
    c = c || getCatalog();
    var list = c.products.slice();
    var catOrder = {};
    c.categories.forEach(function (x) { catOrder[x.id] = x.order || 0; });
    if (catId && catId !== 'all') list = list.filter(function (p) { return p.cat === catId; });
    return list.sort(function (a, b) {
      var ca = catOrder[a.cat] || 0, cb = catOrder[b.cat] || 0;
      if (ca !== cb) return ca - cb;
      return (a.order || 0) - (b.order || 0);
    });
  }
  function byId(id, c) {
    return (c || getCatalog()).products.filter(function (p) { return p.id === id; })[0] || null;
  }

  /* --- offers --- */
  function discountFor(p, c) {
    var best = 0, label = '';
    (c || getCatalog()).offers.forEach(function (o) {
      if (!o.active) return;
      var hit = (o.type === 'product' && o.target === p.id) || (o.type === 'category' && o.target === p.cat);
      if (hit && o.percent > best) { best = Number(o.percent) || 0; label = 'خصم ' + best + '٪'; }
    });
    return { percent: best, label: label };
  }
  function isBogo(p, c) {
    return (c || getCatalog()).offers.some(function (o) {
      return o.active && o.type === 'bogo' && o.target === p.id;
    });
  }
  function priceOf(p, c) {
    var d = discountFor(p, c);
    return Math.round(p.price * (100 - d.percent) / 100);
  }
  function offerLabel(p, c) {
    if (isBogo(p, c)) return { text: 'التالت هدية', cls: 'badge--rose' };
    var d = discountFor(p, c);
    if (d.percent > 0) return { text: d.label, cls: 'badge--brass' };
    return null;
  }

  function money(n) {
    return Number(n || 0).toLocaleString('en-US') + ' ج.م';
  }

  /* --- cart --- */
  function getCart() {
    try { var raw = localStorage.getItem(CART_KEY); var arr = raw ? JSON.parse(raw) : []; return Array.isArray(arr) ? arr : []; }
    catch (e) { return []; }
  }
  function setCart(arr) {
    localStorage.setItem(CART_KEY, JSON.stringify(arr));
    try { document.dispatchEvent(new CustomEvent('cart:change')); } catch (e) {}
  }
  function addToCart(id, qty) {
    qty = Math.max(1, parseInt(qty || 1, 10));
    var cart = getCart(), found = false;
    cart.forEach(function (l) { if (l.id === id) { l.qty = Math.min(99, l.qty + qty); found = true; } });
    if (!found) cart.push({ id: id, qty: Math.min(99, qty) });
    setCart(cart);
  }
  function setQty(id, qty) {
    var cart = getCart();
    qty = parseInt(qty, 10);
    cart = cart.map(function (l) { return l.id === id ? { id: l.id, qty: qty } : l; })
               .filter(function (l) { return l.qty > 0; });
    setCart(cart);
  }
  function removeFromCart(id) { setCart(getCart().filter(function (l) { return l.id !== id; })); }
  function clearCart() { setCart([]); }

  function getGift() {
    try { var raw = localStorage.getItem(GIFT_KEY); return raw ? JSON.parse(raw) : {}; }
    catch (e) { return {}; }
  }
  function setGift(g) { localStorage.setItem(GIFT_KEY, JSON.stringify(g || {})); }

  function cartLines(c) {
    c = c || getCatalog();
    return getCart().map(function (l) {
      var p = byId(l.id, c);
      if (!p) return null;
      var unit = priceOf(p, c);
      var free = isBogo(p, c) ? Math.floor(l.qty / 3) : 0;
      var total = unit * (l.qty - free);
      return { p: p, qty: l.qty, unit: unit, free: free, total: total, listTotal: p.price * l.qty };
    }).filter(Boolean);
  }
  function cartTotals(c) {
    var lines = cartLines(c);
    var subtotal = 0, list = 0, count = 0;
    lines.forEach(function (l) { subtotal += l.total; list += l.listTotal; count += l.qty; });
    return { lines: lines, subtotal: subtotal, list: list, saved: list - subtotal, count: count };
  }

  function orderMessage(c) {
    c = c || getCatalog();
    var t = cartTotals(c);
    if (!t.lines.length) return '';
    var rows = t.lines.map(function (l) {
      var free = l.free ? ' (+' + l.free + ' هدية)' : '';
      return '• ' + l.p.name + ' × ' + l.qty + free + ' — ' + money(l.total);
    });
    var g = getGift();
    var giftLines = [];
    if (g.occasion) giftLines.push('المناسبة: ' + g.occasion);
    if (g.message) giftLines.push('رسالة الكارت: ' + g.message);
    if (g.sender) giftLines.push('الكارت من: ' + g.sender);
    if (g.date) giftLines.push('تاريخ التسليم: ' + g.date + (g.slot ? ' — ' + g.slot : ''));
    var msg = 'مرحبًا ' + c.settings.shopName + ' 👋\nعايز أطلب:\n' + rows.join('\n') +
      '\n\nالإجمالي: ' + money(t.subtotal) +
      (t.saved > 0 ? '\n(وفّرت ' + money(t.saved) + ')' : '') +
      (giftLines.length ? '\n\n— تفاصيل الهدية —\n' + giftLines.join('\n') : '') +
      '\n\nالاسم: \nالعنوان في ' + c.settings.city + ': ';
    return msg;
  }
  function waLink(text, c) {
    c = c || getCatalog();
    return 'https://wa.me/' + String(c.settings.whatsapp).replace(/\D/g, '') + '?text=' + encodeURIComponent(text);
  }


  function cardHTML(p, c) {
    c = c || getCatalog();
    var d = discountFor(p, c), price = priceOf(p, c), badge = offerLabel(p, c);
    return '<a class="card" href="product.html?id=' + encodeURIComponent(p.id) + '">' +
      '<div class="cardMedia">' + (badge ? '<span class="badge ' + badge.cls + '">' + esc(badge.text) + '</span>' : '') +
      '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" loading="lazy" width="800" height="1000"></div>' +
      '<div class="cardBody"><span class="cardCat">' + esc(catName(p.cat, c)) + '</span>' +
      '<span class="cardName">' + esc(p.name) + '</span>' +
      '<div class="cardFoot"><span class="price">' + money(price) +
      (d.percent > 0 ? ' <s>' + money(p.price) + '</s>' : '') + '</span>' +
      '<span class="small">التفاصيل ←</span></div></div></a>';
  }

  global.Lamsa = {
    DEFAULT_CATALOG: DEFAULT_CATALOG,
    getCatalog: getCatalog, saveCatalog: saveCatalog, resetCatalog: resetCatalog,
    categories: categories, catName: catName, products: products, byId: byId,
    discountFor: discountFor, isBogo: isBogo, priceOf: priceOf, offerLabel: offerLabel,
    money: money, esc: esc, hash: hash, cardHTML: cardHTML,
    getCart: getCart, setCart: setCart, addToCart: addToCart, setQty: setQty,
    removeFromCart: removeFromCart, clearCart: clearCart,
    cartLines: cartLines, cartTotals: cartTotals, orderMessage: orderMessage, waLink: waLink,
    getGift: getGift, setGift: setGift
  };
})(window);
