/* لمسة — the 3D bouquet that builds itself in the hero.
   Loads three.js lazily, caps pixel ratio, falls back to a static illustration. */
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
    var W = stage.clientWidth || 360;
    var H = stage.clientHeight || 360;

    var renderer = new THREE.WebGLRenderer({
      canvas: canvas, antialias: !isSmall, alpha: true, powerPreference: 'low-power'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmall ? 1.5 : 1.8));
    renderer.setSize(W, H, false);

    var scene = new THREE.Scene();
    var cam = new THREE.PerspectiveCamera(34, W / H, 0.1, 40);
    cam.position.set(0, 0.42, 6.4);
    cam.lookAt(0, 0.02, 0);

    scene.add(new THREE.HemisphereLight(0xfff8ec, 0x30402f, 1.15));
    var key = new THREE.DirectionalLight(0xfff1d8, 1.25);
    key.position.set(3.4, 5.2, 4.2);
    scene.add(key);
    var rim = new THREE.DirectionalLight(0xe8c9a8, 0.55);
    rim.position.set(-3.6, 1.4, -2.4);
    scene.add(rim);

    var root = new THREE.Group();
    root.position.y = -0.18;
    scene.add(root);

    /* paper cone */
    var paper = new THREE.MeshStandardMaterial({ color: 0xEADBC2, roughness: 0.95, metalness: 0.0, side: THREE.DoubleSide, flatShading: false });
    var cone = new THREE.Mesh(new THREE.ConeGeometry(0.98, 1.55, 22, 1, true), paper);
    cone.rotation.x = Math.PI;
    cone.position.y = -0.78;
    root.add(cone);

    var band = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 6, 22), new THREE.MeshStandardMaterial({ color: 0xB85F6B, roughness: 0.6 }));
    band.rotation.x = Math.PI / 2;
    band.position.y = -0.42;
    root.add(band);

    /* leaves */
    var leafMat = new THREE.MeshStandardMaterial({ color: 0x3F5D46, roughness: 0.9 });
    var leafGeo = new THREE.SphereGeometry(0.3, 6, 4);
    for (var li = 0; li < 5; li++) {
      var leaf = new THREE.Mesh(leafGeo, leafMat);
      var la = (li / 5) * Math.PI * 2 + 0.4;
      leaf.position.set(Math.cos(la) * 0.55, -0.1 + Math.sin(la) * 0.05, Math.sin(la) * 0.55);
      leaf.scale.set(1, 0.16, 0.42);
      leaf.rotation.y = -la;
      leaf.rotation.z = 0.5;
      root.add(leaf);
    }

    /* blooms */
    var palette = [0xC8384C, 0xE58CA4, 0xF7E9CE, 0xC8384C, 0xE58CA4, 0xF2B49B, 0xEAD8C4];
    var blooms = [];
    var positions = [
      [0, 0.78, 0.02], [0.55, 0.58, 0.1], [-0.55, 0.58, 0.08],
      [0.3, 0.42, 0.42], [-0.3, 0.44, 0.4], [0.62, 0.3, -0.22], [-0.6, 0.32, -0.2]
    ];
    var petalGeo = new THREE.SphereGeometry(0.17, 8, 6);
    var coreGeo = new THREE.SphereGeometry(0.075, 7, 5);
    var stemMat = new THREE.MeshStandardMaterial({ color: 0x3A5741, roughness: 0.9 });
    var stemGeo = new THREE.CylinderGeometry(0.016, 0.016, 1, 5);

    positions.forEach(function (pos, i) {
      var g = new THREE.Group();
      var mat = new THREE.MeshStandardMaterial({ color: palette[i], roughness: 0.72, metalness: 0.02 });
      var coreMat = new THREE.MeshStandardMaterial({ color: 0xC9A56A, roughness: 0.6 });
      var petals = [];
      for (var k = 0; k < 7; k++) {
        var a = (k / 7) * Math.PI * 2 + i * 0.35;
        var petal = new THREE.Mesh(petalGeo, mat);
        petal.position.set(Math.cos(a) * 0.115, 0.055, Math.sin(a) * 0.115);
        petal.scale.set(1, 0.46, 0.68);
        petal.rotation.z = -Math.cos(a) * 0.95;
        petal.rotation.x = Math.sin(a) * 0.95;
        g.add(petal);
        petals.push(petal);
      }
      var core = new THREE.Mesh(coreGeo, coreMat);
      core.position.y = 0.075;
      g.add(core);
      g.position.set(pos[0], pos[1], pos[2]);
      g.rotation.set((Math.random() - 0.5) * 0.5, Math.random() * 3, (Math.random() - 0.5) * 0.5);
      g.scale.setScalar(0.001);

      var stem = new THREE.Mesh(stemGeo, stemMat);
      var from = new THREE.Vector3(pos[0] * 0.75, pos[1] - 0.02, pos[2] * 0.75);
      var to = new THREE.Vector3(0, -0.55, 0);
      var dir = new THREE.Vector3().subVectors(from, to);
      stem.position.copy(to.clone().add(dir.clone().multiplyScalar(0.5)));
      stem.scale.y = dir.length();
      stem.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      stem.visible = false;
      root.add(stem);

      blooms.push({
        group: g, stem: stem, target: new THREE.Vector3(pos[0], pos[1], pos[2]),
        start: new THREE.Vector3(pos[0] * 2.6 + (Math.random() - 0.5), pos[1] + 1.5 + Math.random() * 0.8, pos[2] * 2.6 + 1.2),
        startRot: new THREE.Euler(Math.random() * 2, Math.random() * 6, Math.random() * 2),
        delay: i * 85
      });
      root.add(g);
    });

    var start = performance.now();
    var assembleMs = reduce ? 0 : 1750;
    var rotY = -0.55;
    var drag = 0, dragging = false, lastX = 0, dragVel = 0;
    var visible = true;
    var scrollRot = 0;

    canvas.addEventListener('pointerdown', function (e) {
      dragging = true; lastX = e.clientX; canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - lastX; lastX = e.clientX;
      drag += dx * 0.006; dragVel = dx * 0.0006;
    });
    function endDrag() { dragging = false; }
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('pointerleave', endDrag);

    window.addEventListener('scroll', function () {
      var r = stage.getBoundingClientRect();
      var p = 1 - Math.min(1, Math.max(0, r.top / Math.max(1, window.innerHeight)));
      scrollRot = p * 0.55;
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
        var p = assembleMs === 0 ? 1 : Math.min(1, Math.max(0, (el - b.delay) / 950));
        if (p < 1) done = false;
        var e = easeOut(p);
        b.group.position.lerpVectors(b.start, b.target, e);
        b.group.scale.setScalar(0.001 + 0.999 * e);
        b.group.rotation.set(
          b.startRot.x * (1 - e), b.startRot.y * (1 - e) + e * b.group.rotation.y, b.startRot.z * (1 - e)
        );
        if (p > 0.55) b.stem.visible = true;
      }
      if (done) {
        rotY += 0.0016;
        if (!dragging) { drag += dragVel; dragVel *= 0.94; }
      }
      root.rotation.y = rotY + drag + scrollRot;
      renderer.render(scene, cam);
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
