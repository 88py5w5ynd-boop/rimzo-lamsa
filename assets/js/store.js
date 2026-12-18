/* لمسة — data layer: catalog, offers, cart, helpers.
   Everything lives in localStorage so the shop owner can edit from admin.html. */
(function (global) {
  'use strict';
  var TRUCK_SVG = "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 7h10v8H3z\"/><path d=\"M13 10h4l3 3v2h-7z\"/><circle cx=\"7\" cy=\"17\" r=\"1.6\"/><circle cx=\"17\" cy=\"17\" r=\"1.6\"/></svg>";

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
      { id: 'p1',  name: 'بوكيه ورد بلدي أحمر – ٧ وردات', desc: 'سبع وردات بلدي أحمر، ملفوفة بورق كرافت ومربوطة بشريطة حرير. أول هدية تنفع لأي مناسبة.', price: 450, cat: 'bouquets', audience: ['love', 'friend'], img: 'assets/products/p1.webp', order: 1 },
      { id: 'p2',  name: 'ورد جوري وردي في فازة', desc: 'ورد جوري وردي مع وردة كريمي، عطر قوي بيفضل معاه أسبوع لو اتقص كل يومين.', price: 520, cat: 'bouquets', audience: ['love'], img: 'assets/products/p2.webp', order: 2 },
      { id: 'p3',  name: 'بوكيه ورد أبيض – وسط', desc: 'ورد أبيض وكريمي بتغليف بيج، مناسب للتهاني والزيارات الرسمية.', price: 380, cat: 'bouquets', audience: ['family', 'work'], img: 'assets/products/p3.webp', order: 3 },
      { id: 'p4',  name: 'بوكيه ورد هولندي مشكّل – كبير', desc: 'خليط من الورد الموسمي بألوان السنة، بيتغير شكله حسب المتاح في اليوم.', price: 600, cat: 'bouquets', audience: ['love', 'friend'], img: 'assets/products/p4.webp', order: 4 },
      { id: 'p5',  name: 'بوكس شوكولاتة بلجيكي ١٦ قطعة', desc: 'شوكولاتة بلجيكي حشو براليه وبندق، في صندوق خشب بغطا ذهبي.', price: 320, cat: 'choco', audience: ['family', 'work'], img: 'assets/products/p5.webp', order: 1 },
      { id: 'p6',  name: 'شوكولاتة فادج بالبندق', desc: 'صندوق شوكولاتة صغير مع وردة حمراء، أسهل هدية سريعة ومش مكلفة.', price: 240, cat: 'choco', audience: ['friend', 'work'], img: 'assets/products/p6.webp', order: 2 },
      { id: 'p7',  name: 'علبة هدية مغلّفة بشريط حرير', desc: 'علبة هدية جاهزة بتغليف كرافت وشريط حرير، بنحط جواها اللي تختاره: شمعة معطرة أو شوكولاتة، ومعاها كارت إهداء بنكتبه بإيدينا بالرسالة اللي تبعتها.', price: 190, cat: 'gifts', audience: ['friend', 'family'], img: 'assets/products/p7.webp', order: 1 },
      { id: 'p8',  name: 'مج سيراميك فخار', desc: 'مج سيراميك بلون الطين، ٣٠٠ مل، بيدخل الميكروويف وغسالة الأطباق. بيتغلف مع كارت إهداء لو طلبت.', price: 220, cat: 'gifts', audience: ['work', 'friend'], img: 'assets/products/p8.webp', order: 2 },
      { id: 'p9',  name: 'مزهرية فخار وورد مجفف', desc: 'مزهرية فخار صغيرة معمولة بإيد، مع باقة ورد مجفف بتعيش سنة كاملة.', price: 340, cat: 'dried', audience: ['family', 'love'], img: 'assets/products/p9.webp', order: 1 },
      { id: 'p10', name: 'باقة ورد مجفف «لاست»', desc: 'ورد مجفف طبيعي مربوط بالخيش، بيتعلق على الحيطة أو يتحط في مزهرية.', price: 260, cat: 'dried', audience: ['friend', 'family'], img: 'assets/products/p10.webp', order: 2 },
      { id: 'p11', name: 'بوكس ورد وشوكولاتة', desc: 'بوكيه ورد جوري وسط مع بوكس شوكولاتة ١٦ قطعة، بيتلفّوا سوا في علبة واحدة بسعر أقل من إنك تطلبهم لوحدهم. مناسب للطلبات الكبيرة والمناسبات.', price: 720, cat: 'gifts', audience: ['love'], img: 'assets/products/p11.webp', order: 3, bundle: [{ id: 'p2', qty: 1 }, { id: 'p5', qty: 1 }] },
    ],
    shipping: [
      { id: 'giza',  name: 'الجيزة', price: 45, eta: 'نفس اليوم لو الطلب قبل ٥ العصر', note: 'الدقي والمهندسين والعجوزة وباقي الجيزة' },
      { id: 'cairo', name: 'القاهرة', price: 65, eta: '١–٢ يوم عمل', note: 'التوصيل بيتأكد على واتساب حسب المنطقة' },
      { id: 'alex',  name: 'الإسكندرية', price: 95, eta: '٢–٣ أيام عمل', note: 'شحن خارج الجيزة والقاهرة' },
      { id: 'other', name: 'باقي المحافظات', price: 120, eta: '٣–٥ أيام عمل', note: 'شحن، ويتأكد قبل التجهيز' }
    ],
    audiences: [
      { id: 'love',   name: 'لحد بتحبه' },
      { id: 'friend', name: 'لصاحبك' },
      { id: 'family', name: 'للعيلة' },
      { id: 'work',   name: 'لزميل شغل' },
      { id: 'bride',  name: 'للعروسة' }
    ],
    reviews: [
      { id: 'r1', product: '', name: 'منة ع.', date: 'نوفمبر ٢٠٢٦', stars: 5, active: true, text: 'البوكيه وصل زي الصورة بالظبط، والكارت كان مكتوب بخط حلو. التوصيل كان قبل الميعاد.' },
      { id: 'r2', product: 'p2', name: 'أحمد س.', date: 'أكتوبر ٢٠٢٦', stars: 4, active: true, text: 'الورد فتح تاني يوم كمان، وده اللي خلاني أطلب تاني. بس كان نفسي يبقى فيه اختيار أكتر في الورق.' },
      { id: 'r3', product: '', name: 'سارة م.', date: 'سبتمبر ٢٠٢٦', stars: 5, active: true, text: 'طلبت صندوق الشوكولاتة مع كارت، واتظبط في نفس اليوم ووصل في الميعاد.' }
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
      if (raw) raw = raw.replace(/assets\/products\/([\w-]+)\.jpg/g, 'assets/products/$1.webp');
      if (!raw) return clone(DEFAULT_CATALOG);
      var c = JSON.parse(raw);
      if (!c || !Array.isArray(c.products) || !Array.isArray(c.categories)) return clone(DEFAULT_CATALOG);
      c.offers = Array.isArray(c.offers) ? c.offers : [];
      c.shipping = Array.isArray(c.shipping) ? c.shipping : clone(DEFAULT_CATALOG.shipping);
      c.audiences = Array.isArray(c.audiences) ? c.audiences : clone(DEFAULT_CATALOG.audiences);
      c.reviews = Array.isArray(c.reviews) ? c.reviews : clone(DEFAULT_CATALOG.reviews);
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

  /* --- shipping / audiences / reviews / bundles --- */
  function zones(c) { return (c || getCatalog()).shipping.slice(); }
  function zone(id, c) {
    if (!id) return null;
    return zones(c).filter(function (z) { return z.id === id; })[0] || null;
  }
  function bundleItems(p, c) {
    if (!p || !Array.isArray(p.bundle) || !p.bundle.length) return [];
    return p.bundle.map(function (b) {
      var it = byId(b.id, c);
      return it ? { product: it, qty: Math.max(1, Number(b.qty) || 1) } : null;
    }).filter(Boolean);
  }
  function bundleSum(p, c) {
    return bundleItems(p, c).reduce(function (s, it) { return s + it.product.price * it.qty; }, 0);
  }
  function reviews(slug, c) {
    return (c || getCatalog()).reviews.filter(function (r) {
      if (r.active === false) return false;
      if (!slug) return true;
      return !r.product || r.product === slug;
    });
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
    try {
      var raw = localStorage.getItem(GIFT_KEY);
      var g = raw ? JSON.parse(raw) : {};
      return (g && typeof g === "object") ? g : {};
    } catch (e) { return {}; }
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
    var g = getGift();
    var z = zone(g.zone, c);
    var shipping = z ? Number(z.price) || 0 : 0;
    return { lines: lines, subtotal: subtotal, list: list, saved: list - subtotal, count: count, shipping: shipping, zone: z, total: subtotal + shipping };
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
    if (g.sender) giftLines.push('الكارت من: ' + g.sender);
    if (g.recipient) giftLines.push('اسم المستلم: ' + g.recipient);
    if (g.recipientPhone) giftLines.push('تليفون المستلم: ' + g.recipientPhone);
    if (g.message) giftLines.push('رسالة الكارت: ' + g.message);
    if (g.date) giftLines.push('تاريخ التسليم: ' + g.date + (g.slot ? ' — ' + g.slot : ''));
    var msg = 'مرحبًا ' + c.settings.shopName + ' 👋\nعايز أطلب:\n' + rows.join('\n') +
      '\n\nالإجمالي قبل التوصيل: ' + money(t.subtotal) +
      (t.saved > 0 ? '\n(وفّرت ' + money(t.saved) + ')' : '') +
      '\nالتوصيل' + (t.zone ? ' (' + t.zone.name + ' · ' + t.zone.eta + ')' : ' (المحافظة لسه مش محددة)') + ': ' + (t.zone ? money(t.shipping) : '—') +
      '\nالإجمالي: ' + money(t.total) +
      (giftLines.length ? '\n\n— تفاصيل الهدية —\n' + giftLines.join('\n') : '') +
      '\n\nالاسم: \nالعنوان في ' + (t.zone ? t.zone.name : c.settings.city) + ': ';
    return msg;
  }
  function waLink(text, c) {
    c = c || getCatalog();
    return 'https://wa.me/' + String(c.settings.whatsapp).replace(/\D/g, '') + '?text=' + encodeURIComponent(text);
  }


  function cardHTML(p, c) {
    c = c || getCatalog();
    var d = discountFor(p, c), price = priceOf(p, c), badge = offerLabel(p, c);
    var url = 'product.html?id=' + encodeURIComponent(p.id);
    return '<article class="card">' +
      '<a class="cardMedia" href="' + url + '">' + (badge ? '<span class="badge ' + badge.cls + '">' + esc(badge.text) + '</span>' : '') +
      '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" loading="lazy" width="800" height="1000"></a>' +
      '<div class="cardBody"><span class="cardCat">' + esc(catName(p.cat, c)) + '</span>' +
      '<a class="cardName" href="' + url + '">' + esc(p.name) + '</a>' +
      '<div class="cardFoot"><span class="price">' + money(price) +
      (d.percent > 0 ? ' <s>' + money(p.price) + '</s>' : '') + '</span></div>' +
      '<button class="cardAdd" type="button" data-add-card="' + esc(p.id) + '">أضف للسلة</button>' +
      '<span class="cardDeliv">' + TRUCK_SVG + ' توصيل الجيزة نفس اليوم</span>' +
      '</div></article>';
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
    zones: zones, zone: zone, bundleItems: bundleItems, bundleSum: bundleSum, reviews: reviews,
    getGift: getGift, setGift: setGift
  };
})(window);
