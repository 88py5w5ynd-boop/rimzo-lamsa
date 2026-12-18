/* لمسة — the 3D bouquet that builds itself in the hero.
   three.js is loaded lazily; pixel ratio is capped; a static SVG takes over when WebGL is missing. */
(function () {
  'use strict';
  var stage = document.getElementById('stage');
  if (!stage) return;
  var canvas = document.getElementById('scene');
  var fallbackEl = document.getElementById('stageFallback');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function showFallback() {
    if (fallbackEl) fallbackEl.hidden = false;
    if (canvas) canvas.style.display = 'none';
  }
  function webglOK() {
    try {
      var c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch (e) { return false; }
  }
  if (!webglOK()) { showFallback(); return; }

  import('../vendor/three.module.min.js').then(build).catch(showFallback);

  function build(THREE) {
    var isSmall = window.innerWidth < 760;
    var W = stage.clientWidth || 350;
    var H = stage.clientHeight || 350;

    var renderer = new THREE.WebGLRenderer({
      canvas: canvas, antialias: !isSmall, alpha: true, powerPreference: 'low-power'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmall ? 1.35 : 1.75));
    renderer.setSize(W, H, false);

    var scene = new THREE.Scene();
    var cam = new THREE.PerspectiveCamera(33, W / H, 0.1, 40);
    cam.position.set(0, 0.75, 6.1);
    cam.lookAt(0, 0.12, 0);

    scene.add(new THREE.HemisphereLight(0xfffaf0, 0xb0a189, 2.1));
    var key = new THREE.DirectionalLight(0xfff6e6, 2.3);
    key.position.set(2.6, 4.4, 5.2);
    scene.add(key);
    var fill = new THREE.DirectionalLight(0xffe9d6, 0.9);
    fill.position.set(-3.4, 1.6, 2.6);
    scene.add(fill);
    var rim = new THREE.DirectionalLight(0xf7d9b8, 0.5);
    rim.position.set(0, 2.4, -4);
    scene.add(rim);

    var root = new THREE.Group();
    root.position.y = 0.06;
    scene.add(root);

    /* paper wrap: a cone open at the top */
    var paper = new THREE.MeshStandardMaterial({ color: 0xF1E4CC, roughness: 0.96, metalness: 0, side: THREE.DoubleSide });
    var wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.22, 1.3, isSmall ? 18 : 26, 1, true), paper);
    wrap.position.y = -0.6;
    root.add(wrap);

    var paperEdge = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.026, 6, isSmall ? 20 : 30),
      new THREE.MeshStandardMaterial({ color: 0xD9C6A4, roughness: 0.9 }));
    paperEdge.rotation.x = Math.PI / 2;
    paperEdge.position.y = 0.045;
    root.add(paperEdge);

    var band = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, isSmall ? 5 : 7, isSmall ? 18 : 26),
      new THREE.MeshStandardMaterial({ color: 0xB85F6B, roughness: 0.55 }));
    band.rotation.x = Math.PI / 2;
    band.position.y = -0.34;
    root.add(band);

    /* leaves peeking out of the wrap */
    var leafMat = new THREE.MeshStandardMaterial({ color: 0x466B4E, roughness: 0.9 });
    var leafGeo = new THREE.SphereGeometry(0.3, isSmall ? 6 : 7, 5);
    for (var li = 0; li < 6; li++) {
      var leaf = new THREE.Mesh(leafGeo, leafMat);
      var la = (li / 6) * Math.PI * 2 + 0.3;
      leaf.position.set(Math.cos(la) * 0.6, 0.06 + Math.sin(la * 2) * 0.04, Math.sin(la) * 0.6);
      leaf.scale.set(1, 0.14, 0.4);
      leaf.rotation.y = -la;
      leaf.rotation.z = 0.75;
      root.add(leaf);
    }

    /* blooms */
    var palette = [0xD23A50, 0xE88CA6, 0xF8ECCE, 0xC22F49, 0xE9A0B4, 0xF3B79F, 0xEAD9C4];
    var blooms = [];
    var positions = [
      [0, 0.98, 0.06], [0.56, 0.76, 0.14], [-0.56, 0.78, 0.12],
      [0.3, 0.6, 0.46], [-0.32, 0.62, 0.44], [0.66, 0.42, -0.16], [-0.64, 0.44, -0.14]
    ];
    var petalGeo = new THREE.SphereGeometry(0.17, isSmall ? 7 : 9, isSmall ? 5 : 7);
    var coreGeo = new THREE.SphereGeometry(0.045, 6, 5);
    var stemMat = new THREE.MeshStandardMaterial({ color: 0x3F6047, roughness: 0.9 });
    var stemGeo = new THREE.CylinderGeometry(0.017, 0.017, 1, 5);

    positions.forEach(function (pos, i) {
      var g = new THREE.Group();
      var outerCol = new THREE.Color(palette[i]).multiplyScalar(0.82);
      var innerCol = new THREE.Color(palette[i]).lerp(new THREE.Color(0xffffff), 0.18);
      var mat = new THREE.MeshStandardMaterial({ color: outerCol, roughness: 0.6, metalness: 0.02 });
      var matIn = new THREE.MeshStandardMaterial({ color: innerCol, roughness: 0.55, metalness: 0.02 });
      var coreMat = new THREE.MeshStandardMaterial({ color: 0xC79F5E, roughness: 0.5 });

      for (var k = 0; k < (isSmall ? 5 : 7); k++) {
        var a = (k / (isSmall ? 5 : 7)) * Math.PI * 2;
        var petal = new THREE.Mesh(petalGeo, mat);
        petal.position.set(Math.cos(a) * 0.145, 0.015, Math.sin(a) * 0.145);
        petal.scale.set(0.44, 0.2, 0.95);
        petal.rotation.y = -a;
        petal.rotation.z = 0.58;
        g.add(petal);
      }
      for (var k2 = 0; k2 < (isSmall ? 3 : 4); k2++) {
        var a2 = (k2 / (isSmall ? 3 : 4)) * Math.PI * 2 + 0.7;
        var inner = new THREE.Mesh(petalGeo, matIn);
        inner.position.set(Math.cos(a2) * 0.062, 0.06, Math.sin(a2) * 0.062);
        inner.scale.set(0.34, 0.17, 0.6);
        inner.rotation.y = -a2;
        inner.rotation.z = 0.95;
        g.add(inner);
      }
      var core = new THREE.Mesh(coreGeo, coreMat);
      core.position.y = 0.075;
      g.add(core);

      g.position.set(pos[0], pos[1], pos[2]);
      var finalRot = new THREE.Euler(
        -1.05 + (Math.random() - 0.5) * 0.42,
        (Math.random() - 0.5) * 0.5,
        (Math.random() - 0.5) * 0.22
      );
      g.rotation.copy(finalRot);
      g.scale.setScalar(0.001);
      g.userData.finalScale = 1.02 + (i % 3) * 0.07;

      var from = new THREE.Vector3(pos[0] * 0.7, pos[1] - 0.02, pos[2] * 0.7);
      var to = new THREE.Vector3(0, -0.5, 0);
      var dir = new THREE.Vector3().subVectors(from, to);
      var stem = new THREE.Mesh(stemGeo, stemMat);
      stem.position.copy(to.clone().add(dir.clone().multiplyScalar(0.5)));
      stem.scale.y = dir.length();
      stem.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      stem.visible = false;
      root.add(stem);

      blooms.push({
        group: g, stem: stem,
        target: new THREE.Vector3(pos[0], pos[1], pos[2]),
        start: new THREE.Vector3(pos[0] * 2.2 + (Math.random() - 0.5) * 1.2, pos[1] + 1.3 + Math.random() * 0.7, pos[2] * 2.2 + 1.4),
        finalRot: finalRot,
        startRot: new THREE.Euler(Math.random() * 2 - 1, Math.random() * 6, Math.random() * 2 - 1),
        delay: i * 80
      });
      root.add(g);
    });

    var start = performance.now();
    var assembleMs = reduce ? 0 : 1700;
    var rotY = -0.5;
    var drag = 0, dragging = false, lastX = 0, dragVel = 0;
    var visible = true;
    var scrollRot = 0;

    canvas.addEventListener('pointerdown', function (e) {
      dragging = true; lastX = e.clientX;
      if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - lastX; lastX = e.clientX;
      drag += dx * 0.006; dragVel = dx * 0.0007;
    });
    function endDrag() { dragging = false; }
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('pointerleave', endDrag);

    window.addEventListener('scroll', function () {
      var r = stage.getBoundingClientRect();
      var p = 1 - Math.min(1, Math.max(0, r.top / Math.max(1, window.innerHeight)));
      scrollRot = p * 0.5;
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting && !document.hidden;
      }, { threshold: 0.05 }).observe(stage);
    }
    document.addEventListener('visibilitychange', function () { visible = !document.hidden; });

    function easeOut(x) { return 1 - Math.pow(1 - x, 3); }

    function frame(now) {
      requestAnimationFrame(frame);
      if (!visible) return;
      var el = now - start;
      var done = true;
      for (var i = 0; i < blooms.length; i++) {
        var b = blooms[i];
        var p = assembleMs === 0 ? 1 : Math.min(1, Math.max(0, (el - b.delay) / 900));
        if (p < 1) done = false;
        var e = easeOut(p);
        b.group.position.lerpVectors(b.start, b.target, e);
        b.group.scale.setScalar(0.001 + 0.999 * e * (b.group.userData.finalScale || 1));
        b.group.rotation.set(
          b.startRot.x + (b.finalRot.x - b.startRot.x) * e,
          b.startRot.y + (b.finalRot.y - b.startRot.y) * e,
          b.startRot.z + (b.finalRot.z - b.startRot.z) * e
        );
        if (p > 0.5) b.stem.visible = true;
      }
      if (done) {
        rotY += 0.0016;
        if (!dragging) { drag += dragVel; dragVel *= 0.94; }
      }
      root.rotation.y = rotY + drag + scrollRot;
      renderer.render(scene, cam);
      if (fallbackEl && !fallbackEl.hidden) fallbackEl.hidden = true;
    }

    function resize() {
      var w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    }
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
    else window.addEventListener('resize', resize);

    requestAnimationFrame(frame);
  }
})();
