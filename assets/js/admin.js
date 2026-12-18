/* لمسة — admin panel. Everything is stored in localStorage on this device. */
(function () {
  'use strict';
  var L = window.Lamsa;
  var SESSION = 'lamsa.admin.session';
  var c = L.getCatalog();
  var editingId = null;
  var pendingImage = '';

  function $(id) { return document.getElementById(id); }
  function toast(msg, bad) {
    var t = $('aToast');
    t.textContent = msg;
    t.style.background = bad ? 'var(--danger)' : 'var(--green)';
    t.classList.add('is-on');
    clearTimeout(t._t);
    t._t = setTimeout(function () { t.classList.remove('is-on'); }, 2600);
  }
  function persist() { L.saveCatalog(c); }
  function uid(prefix) { return prefix + Date.now().toString(36) + Math.floor(Math.random() * 100).toString(36); }
  function move(arr, i, dir) {
    var j = i + dir;
    if (j < 0 || j >= arr.length) return false;
    var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    arr.forEach(function (x, k) { x.order = k + 1; });
    return true;
  }

  /* ---------- auth ---------- */
  function isIn() { try { return sessionStorage.getItem(SESSION) === '1'; } catch (e) { return false; } }
  function showApp() {
    $('loginView').hidden = true;
    $('adminView').hidden = false;
    $('logoutBtn').hidden = false;
    renderAll();
  }
  if (isIn()) showApp();
  else $('loginView').hidden = false;

  $('loginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var pass = $('loginPass').value;
    if (L.hash(pass) === c.settings.adminHash) {
      try { sessionStorage.setItem(SESSION, '1'); } catch (err) {}
      $('loginPass').value = '';
      showApp();
    } else {
      $('loginErr').textContent = 'الباسورد غلط، جرّب تاني.';
    }
  });
  $('logoutBtn').addEventListener('click', function () {
    try { sessionStorage.removeItem(SESSION); } catch (e) {}
    location.reload();
  });

  /* ---------- tabs ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.adminTabs button'), function (b) {
    b.addEventListener('click', function () {
      Array.prototype.forEach.call(document.querySelectorAll('.adminTabs button'), function (x) {
        x.setAttribute('aria-selected', x === b ? 'true' : 'false');
        var panel = $(x.getAttribute('data-panel'));
        if (panel) panel.hidden = x !== b;
      });
    });
  });

  /* ---------- products ---------- */
  function renderProductCats() {
    var sel = $('pCat');
    sel.innerHTML = L.categories(c).map(function (cat) {
      return '<option value="' + L.esc(cat.id) + '">' + L.esc(cat.name) + '</option>';
    }).join('');
  }

  function renderProducts() {
    var list = $('productList');
    var all = L.products(c);
    if (!all.length) {
      list.innerHTML = '<div class="adminNote">مفيش منتجات. ضيف أول منتج من الفورم فوق.</div>';
      return;
    }
    var grouped = {};
    all.forEach(function (p) { (grouped[p.cat] = grouped[p.cat] || []).push(p); });
    var html = '';
    L.categories(c).forEach(function (cat) {
      var items = grouped[cat.id] || [];
      if (!items.length) return;
      html += '<div class="adminGroup"><span class="tag">' + L.esc(cat.name) + '</span>';
      items.forEach(function (p, i) {
        html += '<div class="adminItem" data-id="' + L.esc(p.id) + '">' +
          '<img src="' + L.esc(p.img) + '" alt="">' +
          '<div><b>' + L.esc(p.name) + '</b><span>' + L.money(p.price) + ' · ترتيب ' + (p.order || 0) + '</span></div>' +
          '<div class="iconBtns">' +
            '<button class="iconBtn" data-act="up" title="اطلع">↑</button>' +
            '<button class="iconBtn" data-act="down" title="انزل">↓</button>' +
            '<button class="iconBtn" data-act="edit" title="تعديل">✎</button>' +
            '<button class="iconBtn iconBtn--danger" data-act="del" title="امسح">🗑</button>' +
          '</div></div>';
      });
      html += '</div>';
    });
    list.innerHTML = html;
  }

  $('productList').addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-act]');
    if (!btn) return;
    var row = btn.closest('.adminItem');
    var id = row.getAttribute('data-id');
    var p = L.byId(id, c);
    if (!p) return;
    var act = btn.getAttribute('data-act');
    if (act === 'edit') { startEdit(p); return; }
    if (act === 'del') {
      if (!confirm('تمسح «' + p.name + '»؟')) return;
      c.products = c.products.filter(function (x) { return x.id !== id; });
      persist(); renderProducts(); renderOffers(); toast('المنتج اتمسح');
      return;
    }
    var sameCat = L.products(c, p.cat);
    var i = sameCat.findIndex(function (x) { return x.id === id; });
    if (move(sameCat, i, act === 'up' ? -1 : 1)) { persist(); renderProducts(); }
  });

  function startEdit(p) {
    editingId = p.id;
    $('pName').value = p.name;
    $('pDesc').value = p.desc;
    $('pPrice').value = p.price;
    $('pCat').value = p.cat;
    $('pOrder').value = p.order || 1;
    pendingImage = '';
    $('imgPreview').src = p.img;
    $('imgPreview').hidden = false;
    $('pFormTitle').textContent = 'تعديل: ' + p.name;
    $('pSubmit').textContent = 'حفظ التعديل';
    $('pCancel').hidden = false;
    $('pForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function resetProductForm() {
    editingId = null; pendingImage = '';
    $('pForm').reset();
    $('pOrder').value = '';
    $('imgPreview').hidden = true;
    $('pFormTitle').textContent = 'منتج جديد';
    $('pSubmit').textContent = 'ضيف المنتج';
    $('pCancel').hidden = true;
  }
  $('pCancel').addEventListener('click', resetProductForm);

  $('pImg').addEventListener('change', function (e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast('اختار صورة بس', true); return; }
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 900;
        var w = img.width, h = img.height;
        var scale = Math.min(1, max / Math.max(w, h));
        var cv = document.createElement('canvas');
        cv.width = Math.round(w * scale); cv.height = Math.round(h * scale);
        var ctx = cv.getContext('2d');
        ctx.fillStyle = '#FBF7EF'; ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.drawImage(img, 0, 0, cv.width, cv.height);
        pendingImage = cv.toDataURL('image/jpeg', 0.72);
        $('imgPreview').src = pendingImage;
        $('imgPreview').hidden = false;
        toast('الصورة اتصغّرت (' + Math.round(pendingImage.length / 1024) + ' كيلو)');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  $('pForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('pName').value.trim();
    var price = parseInt($('pPrice').value, 10);
    if (!name) { toast('اكتب اسم المنتج', true); return; }
    if (!price || price < 0) { toast('اكتب سعر صحيح', true); return; }
    if (editingId) {
      var p = L.byId(editingId, c);
      p.name = name;
      p.desc = $('pDesc').value.trim();
      p.price = price;
      p.cat = $('pCat').value;
      p.order = parseInt($('pOrder').value, 10) || p.order || 1;
      if (pendingImage) p.img = pendingImage;
      toast('التعديل اتحفظ');
    } else {
      var catId = $('pCat').value;
      var maxOrder = L.products(c, catId).reduce(function (m, x) { return Math.max(m, x.order || 0); }, 0);
      c.products.push({
        id: uid('p'),
        name: name,
        desc: $('pDesc').value.trim(),
        price: price,
        cat: catId,
        img: pendingImage || 'assets/img/bouquet-mixed.svg',
        order: parseInt($('pOrder').value, 10) || maxOrder + 1
      });
      toast('المنتج اتضاف');
    }
    persist();
    resetProductForm();
    renderProducts();
    renderProductCats();
    renderOffers();
  });

  /* ---------- categories ---------- */
  function renderCategories() {
    var list = $('catList');
    var cats = L.categories(c);
    if (!cats.length) { list.innerHTML = '<div class="adminNote">مفيش أقسام.</div>'; return; }
    list.innerHTML = cats.map(function (cat) {
      var n = L.products(c, cat.id).length;
      return '<div class="adminItem" data-id="' + L.esc(cat.id) + '" style="grid-template-columns:1fr auto">' +
        '<div><b>' + L.esc(cat.name) + '</b><span>' + n + ' منتج · ترتيب ' + (cat.order || 0) + '</span></div>' +
        '<div class="iconBtns">' +
          '<button class="iconBtn" data-act="up">↑</button>' +
          '<button class="iconBtn" data-act="down">↓</button>' +
          '<button class="iconBtn" data-act="rename">✎</button>' +
          '<button class="iconBtn iconBtn--danger" data-act="del">🗑</button>' +
        '</div></div>';
    }).join('');
  }

  $('catList').addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-act]');
    if (!btn) return;
    var row = btn.closest('.adminItem');
    var id = row.getAttribute('data-id');
    var cats = L.categories(c);
    var idx = cats.findIndex(function (x) { return x.id === id; });
    var act = btn.getAttribute('data-act');
    if (act === 'up' || act === 'down') {
      if (move(cats, idx, act === 'up' ? -1 : 1)) { persist(); renderCategories(); renderProducts(); }
      return;
    }
    if (act === 'rename') {
      var name = prompt('الاسم الجديد للقسم:', cats[idx].name);
      if (name && name.trim()) { cats[idx].name = name.trim(); persist(); renderCategories(); renderProducts(); }
      return;
    }
    if (act === 'del') {
      if (L.products(c, id).length) { toast('القسم فيه منتجات — انقلها الأول', true); return; }
      if (!confirm('تمسح قسم «' + cats[idx].name + '»؟')) return;
      c.categories = c.categories.filter(function (x) { return x.id !== id; });
      persist(); renderCategories(); renderProductCats(); renderOffers();
      toast('القسم اتمسح');
    }
  });

  $('catForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('catName').value.trim();
    if (!name) return;
    var maxOrder = L.categories(c).reduce(function (m, x) { return Math.max(m, x.order || 0); }, 0);
    c.categories.push({ id: uid('c'), name: name, order: maxOrder + 1 });
    $('catName').value = '';
    persist(); renderCategories(); renderProductCats(); toast('القسم اتضاف');
  });

  /* ---------- offers ---------- */
  function renderOfferTargets() {
    var type = $('oType').value;
    var sel = $('oTarget');
    if (type === 'category') {
      sel.innerHTML = L.categories(c).map(function (cat) {
        return '<option value="' + L.esc(cat.id) + '">' + L.esc(cat.name) + '</option>';
      }).join('');
      $('oPercent').disabled = true;
      $('oPercent').value = '';
    } else {
      sel.innerHTML = L.products(c).map(function (p) {
        return '<option value="' + L.esc(p.id) + '">' + L.esc(p.name) + '</option>';
      }).join('');
      $('oPercent').disabled = type === 'bogo';
      if (type === 'bogo') $('oPercent').value = '';
    }
  }

  function offerText(o) {
    if (o.type === 'product') { var p = L.byId(o.target, c); return 'خصم ' + o.percent + '٪ على ' + (p ? p.name : 'منتج محذوف'); }
    if (o.type === 'category') return 'خصم ' + o.percent + '٪ على كل ' + L.catName(o.target, c);
    var b = L.byId(o.target, c);
    return 'اشتري ٢ والتالت هدية — ' + (b ? b.name : 'منتج محذوف');
  }

  function renderOffers() {
    var list = $('offerList');
    if (!c.offers.length) { list.innerHTML = '<div class="adminNote">مفيش عروض شغالة.</div>'; return; }
    list.innerHTML = c.offers.map(function (o) {
      return '<div class="offerRow" data-id="' + L.esc(o.id) + '">' +
        '<div><span class="tag">' + (o.active ? 'شغال' : 'موقوف') + '</span> ' + L.esc(offerText(o)) + '</div>' +
        '<div class="iconBtns">' +
          '<button class="iconBtn" data-act="toggle" title="تشغيل/إيقاف">' + (o.active ? '⏸' : '▶') + '</button>' +
          '<button class="iconBtn iconBtn--danger" data-act="del">🗑</button>' +
        '</div></div>';
    }).join('');
  }

  $('offerList').addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-act]');
    if (!btn) return;
    var id = btn.closest('[data-id]').getAttribute('data-id');
    var o = c.offers.filter(function (x) { return x.id === id; })[0];
    if (!o) return;
    if (btn.getAttribute('data-act') === 'toggle') { o.active = !o.active; persist(); renderOffers(); toast(o.active ? 'العرض اشتغل' : 'العرض اتوقف'); }
    else { c.offers = c.offers.filter(function (x) { return x.id !== id; }); persist(); renderOffers(); toast('العرض اتمسح'); }
  });

  $('oType').addEventListener('change', renderOfferTargets);
  $('offerForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var type = $('oType').value;
    var target = $('oTarget').value;
    var percent = parseInt($('oPercent').value, 10);
    if (!target) { toast('اختار الحاجة اللي عليها العرض', true); return; }
    if (type !== 'bogo' && (!percent || percent < 1 || percent > 90)) { toast('النسبة من ١ لـ ٩٠', true); return; }
    c.offers.push({ id: uid('o'), type: type, target: target, percent: type === 'bogo' ? 0 : percent, active: true });
    persist(); renderOffers(); $('oPercent').value = '';
    toast('العرض اتضاف');
  });

  /* ---------- settings ---------- */
  function renderSettings() {
    var s = c.settings;
    $('sName').value = s.shopName;
    $('sTag').value = s.tagline;
    $('sPhone').value = s.phone;
    $('sWa').value = s.whatsapp;
    $('sAddress').value = s.address;
    $('sCity').value = s.city;
    $('sDelivery').value = s.deliveryNote;
  }
  $('settingsForm').addEventListener('submit', function (e) {
    e.preventDefault();
    c.settings.shopName = $('sName').value.trim() || c.settings.shopName;
    c.settings.tagline = $('sTag').value.trim();
    c.settings.phone = $('sPhone').value.trim();
    c.settings.whatsapp = $('sWa').value.replace(/\D/g, '');
    c.settings.address = $('sAddress').value.trim();
    c.settings.city = $('sCity').value.trim();
    c.settings.deliveryNote = $('sDelivery').value.trim();
    persist(); toast('الإعدادات اتحفظت');
  });

  $('passForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var cur = $('passNow').value, next = $('passNew').value;
    if (L.hash(cur) !== c.settings.adminHash) { toast('الباسورد الحالي غلط', true); return; }
    if (next.length < 4) { toast('الباسورد الجديد ٤ حروف على الأقل', true); return; }
    c.settings.adminHash = L.hash(next);
    persist(); $('passNow').value = ''; $('passNew').value = '';
    toast('الباسورد اتغير');
  });

  /* ---------- data ---------- */
  function usage() {
    var bytes = 0;
    try { bytes = new Blob([JSON.stringify(c)]).size; } catch (e) { bytes = JSON.stringify(c).length; }
    $('storageUse').textContent = (bytes / 1024).toFixed(0) + ' كيلو بايت من حوالي ٥٠٠٠';
  }
  $('exportBtn').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(c, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    var d = new Date();
    a.href = URL.createObjectURL(blob);
    a.download = 'lamsa-backup-' + d.toISOString().slice(0, 10) + '.json';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
    toast('ملف النسخة الاحتياطية اتنزل');
  });
  $('importFile').addEventListener('change', function (e) {
    var f = e.target.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var data = JSON.parse(r.result);
        if (!data || !Array.isArray(data.products) || !Array.isArray(data.categories)) throw new Error('bad');
        data.offers = Array.isArray(data.offers) ? data.offers : [];
        data.settings = Object.assign({}, c.settings, data.settings || {});
        c = data;
        persist(); renderAll(); toast('البيانات اتحمّلت');
      } catch (err) { toast('الملف مش صحيح', true); }
    };
    r.readAsText(f);
    e.target.value = '';
  });
  $('resetBtn').addEventListener('click', function () {
    if (!confirm('هترجع كل حاجة للبيانات الأصلية؟ كل التعديلات هتتمسح.')) return;
    L.resetCatalog();
    c = L.getCatalog();
    persist(); renderAll(); toast('رجعت للبيانات الأصلية');
  });

  function renderAll() {
    renderProductCats();
    renderProducts();
    renderCategories();
    renderOfferTargets();
    renderOffers();
    renderSettings();
    usage();
  }
})();
