/* The simulator: camera, timeline, x-ray, micro view and labels. */
(function () {
  var T = window.THREE, W = window.W360;
  var renderer = null;
  function getRenderer() {
    if (renderer) return renderer;
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.physicallyCorrectLights = false;
    return renderer;
  }
  W.webgl = function () { try { getRenderer(); return true; } catch (e) { return false; } };

  function lights(scene) {
    var hemi = new T.HemisphereLight(0xffffff, 0x8d8a7a, 0.82);
    var sun = new T.DirectionalLight(0xfff3df, 0.82);
    sun.position.set(7, 14, 9);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    var s = sun.shadow.camera;
    s.left = -16; s.right = 16; s.top = 16; s.bottom = -16; s.far = 50;
    sun.shadow.bias = -0.0015;
    var fill = new T.DirectionalLight(0xcfe0ff, 0.28);
    fill.position.set(-8, 4, -6);
    scene.add(hemi, sun, fill);
    return { hemi: hemi, sun: sun, fill: fill };
  }

  function makeWorld(def, P) {
    var scene = new T.Scene();
    var L = lights(scene);
    var K = new W.Kit();
    K.dim = 0; K.flash = 0;
    K.xr = [];
    K.xray = function (o) { K.xr.push(o); o.visible = false; return o; };
    scene.add(K.root);
    def.build(K, P);
    K.root.traverse(function (o) { if (o.isMesh && o.material && o.material.color) o.userData.base = true; });
    return { scene: scene, K: K, L: L, def: def, mode: false };
  }
  function disposeWorld(w) {
    if (!w) return;
    w.scene.traverse(function (o) {
      if (o.geometry) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { m.dispose(); });
    });
  }

  var ghostFill = null, ghostLine = null;
  function setXray(w, on) {
    if (w.mode === on) return;
    w.mode = on;
    w.K.xrayOn = on;
    if (!ghostFill) {
      ghostFill = new T.MeshBasicMaterial({ color: '#4f9fe0', transparent: true, opacity: 0.09, depthWrite: false, side: T.DoubleSide });
      ghostLine = new T.LineBasicMaterial({ color: '#1765b5', transparent: true, opacity: 0.75 });
    }
    w.K.shells.forEach(function (o) {
      if (o.userData.cloud) { o.userData.cloud.ghost = on; w.K.fade(o, o.userData.cloud.k == null ? 1 : o.userData.cloud.k); return; }
      if (on) {
        o.userData.solid = o.material;
        o.material = ghostFill;
        if (!o.userData.edges) {
          o.userData.edges = new T.LineSegments(new T.EdgesGeometry(o.geometry, 24), ghostLine);
          o.add(o.userData.edges);
        }
        o.userData.edges.visible = true;
        o.castShadow = false;
      } else if (o.userData.solid) {
        o.material = o.userData.solid;
        if (o.userData.edges) o.userData.edges.visible = false;
        o.castShadow = true;
      }
    });
    w.K.xr.forEach(function (o) { o.visible = on; });
  }

  W.Sim = function (host, topic, hooks) {
    var R = getRenderer();
    var P = {};
    (topic.params || []).forEach(function (p) { P[p.k] = p.val; });
    var camera = new T.PerspectiveCamera(42, 1, 0.05, 400);
    var main = makeWorld(topic, P);
    var micro = null, microId = null;
    var st = { s: 0, f: 0, playing: true, speed: 1, mode: 'real', base: 'real', labels: true, t: 0 };
    var cam = { th: 0, ph: 1.2, r: 20, at: new T.Vector3() };
    var want = { th: 0, ph: 1.2, r: 20, at: new T.Vector3() };
    var range = { min: 4, max: 60 };
    var fitK = 1;

    host.prepend(R.domElement);
    R.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';
    var tags = document.createElement('div');
    tags.className = 'tags';
    host.append(tags);
    var labelEls = [];

    function cur() { return micro || main; }
    function fit() {
      var a = camera.aspect || 1;
      return Math.pow(Math.max(1, 1.25 / a), 0.65);
    }
    function aim(view, snap) {
      var p = W.V(view.cam || [0, 6, 20]), a = W.V(view.at || [0, 2, 0]), d = p.sub(a);
      var r = d.length();
      fitK = fit();
      want.r = r * fitK;
      want.th = Math.atan2(d.x, d.z);
      want.ph = Math.acos(W.clamp(d.y / r, -1, 1));
      want.at.copy(a);
      range.min = want.r * 0.3;
      range.max = want.r * 2.1;
      if (snap) { cam.th = want.th; cam.ph = want.ph; cam.r = want.r * 1.18; cam.at.copy(want.at); }
    }
    function view() { return micro ? micro.def : topic.stages[st.s]; }

    function rebuildLabels() {
      tags.textContent = '';
      labelEls = cur().K.labels.map(function (l) {
        var el = document.createElement('button');
        el.type = 'button';
        el.className = 'tag' + (l.o.i ? ' has' : '');
        el.textContent = hooks.text(l.text) + (l.o.i ? ' ⓘ' : '');
        el.onclick = function () { if (l.o.i) hooks.info(l.text, l.o.i); };
        tags.append(el);
        return { l: l, el: el, w: 0, h: 0 };
      });
    }

    function setMicro(id) {
      if (id === microId) return;
      disposeWorld(micro);
      micro = null; microId = id;
      if (id) micro = makeWorld(topic.micro[id], P);
      host.dataset.sky = id ? (topic.micro[id].sky || 'deep') : (topic.stages[st.s].sky || topic.sky || 'day');
      rebuildLabels();
      aim(view(), true);
    }

    function go(i, f) {
      var n = topic.stages.length;
      i = Math.max(0, Math.min(n - 1, i));
      var changed = i !== st.s;
      st.s = i; st.f = f || 0;
      if (changed) {
        if (micro) {
          if (topic.stages[i].micro) setMicro(topic.stages[i].micro);
          else { st.mode = st.base; setMicro(null); }
        } else { host.dataset.sky = topic.stages[i].sky || topic.sky || 'day'; aim(view()); }
        hooks.stage(i);
      }
    }
    function setMode(m) {
      if (m === 'micro') {
        var id = topic.stages[st.s].micro;
        if (!id) return;
        if (st.mode !== 'micro') st.base = st.mode;
        st.mode = 'micro';
        setMicro(id);
      } else {
        st.mode = st.base = m;
        if (micro) setMicro(null);
        setXray(main, m === 'xray');
      }
      hooks.mode(st.mode);
    }
    function zoom(k) {
      if (k < 1 && st.mode !== 'micro' && want.r <= range.min * 1.02 && topic.stages[st.s].micro) { setMode('micro'); return; }
      if (k > 1 && st.mode === 'micro' && want.r >= range.max * 0.98) { setMode(st.base); want.r = range.min * 1.6; return; }
      want.r = W.clamp(want.r * k, range.min, range.max);
    }

    /* touch and mouse */
    var pts = new Map(), pinch = 0, mid = null, over = 0;
    var el = R.domElement;
    el.onpointerdown = function (e) { pts.set(e.pointerId, [e.clientX, e.clientY]); try { el.setPointerCapture(e.pointerId); } catch (x) {} pinch = 0; mid = null; over = 0; };
    el.onpointerup = el.onpointercancel = el.onlostpointercapture = function (e) { pts.delete(e.pointerId); pinch = 0; mid = null; };
    el.onpointermove = function (e) {
      var p = pts.get(e.pointerId);
      if (!p) return;
      var dx = e.clientX - p[0], dy = e.clientY - p[1];
      p[0] = e.clientX; p[1] = e.clientY;
      if (pts.size === 1) {
        want.th -= dx * 0.008;
        want.ph = W.clamp(want.ph - dy * 0.006, 0.12, 2.6);
      } else if (pts.size === 2) {
        var a = Array.from(pts.values()), d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]);
        var m = [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2];
        if (pinch) {
          var k = pinch / Math.max(1, d);
          /* keep pinching past the limit to dive into the micro view */
          if ((k < 1 && want.r <= range.min * 1.02) || (k > 1 && want.r >= range.max * 0.98)) {
            over += Math.abs(1 - k);
            if (over > 0.35) { over = 0; zoom(k); pts.clear(); }
          } else zoom(k);
        }
        if (mid) pan(m[0] - mid[0], m[1] - mid[1]);
        pinch = d; mid = m;
      }
    };
    el.onwheel = function (e) { e.preventDefault(); zoom(e.deltaY > 0 ? 1.1 : 1 / 1.1); };
    var right = new T.Vector3(), up = new T.Vector3();
    function pan(dx, dy) {
      var k = cam.r / Math.max(200, el.clientHeight);
      right.setFromMatrixColumn(camera.matrix, 0);
      up.setFromMatrixColumn(camera.matrix, 1);
      want.at.addScaledVector(right, -dx * k * 0.8).addScaledVector(up, dy * k * 0.8);
    }

    var w = 0, h = 0, raf = 0, last = performance.now(), slow = 0, placed = 0;
    function size() {
      var nw = host.clientWidth, nh = host.clientHeight;
      if (!nw || !nh || (nw === w && nh === h)) return;
      w = nw; h = nh;
      R.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      var k = fit() / fitK;
      want.r *= k; cam.r *= k; range.min *= k; range.max *= k; fitK *= k;
      labelEls.forEach(function (L) { L.w = 0; });
    }

    var v = new T.Vector3();
    function placeLabels(world) {
      var used = [];
      labelEls.forEach(function (L) {
        var o = L.l.o, on = st.labels && (!o.s || micro || (st.s >= o.s[0] && st.s <= o.s[1]));
        if (on && o.x && st.mode !== 'xray') on = false;
        if (on) {
          if (L.l.pos.isObject3D) {
            L.l.pos.getWorldPosition(v);
            var q = L.l.pos; while (q) { if (!q.visible) { on = false; break; } q = q.parent; }
          } else v.copy(L.l.pos);
          v.project(camera);
          if (v.z > 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1) on = false;
        }
        if (on) {
          L.el.style.display = '';
          if (!L.w) { L.w = L.el.offsetWidth; L.h = L.el.offsetHeight; }
          var y = (1 - v.y) / 2 * h, edge = y < 232 ? 50 : 3, x = W.clamp((v.x + 1) / 2 * w, L.w / 2 + 3, w - L.w / 2 - edge), ok = false;
          var tries = [0, -1, 1, -2, 2, -3, 3];
          for (var i = 0; i < tries.length && !ok; i++) {
            var yy = W.clamp(y + tries[i] * (L.h + 2), L.h / 2 + 3, h - L.h / 2 - 3);
            ok = !used.some(function (u) { return Math.abs(u[0] - x) < (u[2] + L.w) / 2 && Math.abs(u[1] - yy) < L.h + 1; });
            if (ok) { used.push([x, yy, L.w]); L.el.style.transform = 'translate(' + Math.round(x - L.w / 2) + 'px,' + Math.round(yy - L.h / 2) + 'px)'; }
          }
          if (!ok) L.el.style.display = 'none';
        } else L.el.style.display = 'none';
      });
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (document.hidden) return;
      size();
      if (!w) return;
      if (st.playing) {
        st.t += dt * st.speed;
        var d = topic.stages[st.s].d || 9;
        if (!micro) {
          st.f += dt * st.speed / d;
          if (st.f >= 1) {
            if (st.s < topic.stages.length - 1) go(st.s + 1, 0);
            else { st.f = 1; st.playing = false; hooks.play(false); }
          }
        }
      }
      var world = cur(), K = world.K;
      var c = { t: st.t, dt: st.playing ? dt * st.speed : 0, s: st.s, f: st.f, u: st.s + st.f, p: P };
      K.flash = Math.max(0, K.flash - dt * 4);
      K.stageShow.forEach(function (x) { x[0].visible = st.s >= x[1] && st.s <= x[2]; });
      for (var i = 0; i < K.updates.length; i++) K.updates[i](c);
      world.L.hemi.intensity = 0.82 * (1 - K.dim * 0.55) + K.flash * 1.4;
      world.L.sun.intensity = 0.82 * (1 - K.dim * 0.75) + K.flash;

      var e = Math.min(1, dt * 4.2);
      var dth = want.th - cam.th;
      dth = Math.atan2(Math.sin(dth), Math.cos(dth));
      cam.th += dth * e;
      cam.ph += (want.ph - cam.ph) * e;
      cam.r += (want.r - cam.r) * e;
      cam.at.lerp(want.at, e);
      camera.position.set(cam.at.x + cam.r * Math.sin(cam.ph) * Math.sin(cam.th), cam.at.y + cam.r * Math.cos(cam.ph), cam.at.z + cam.r * Math.sin(cam.ph) * Math.cos(cam.th));
      camera.lookAt(cam.at);
      camera.updateMatrixWorld();
      R.render(world.scene, camera);
      placeLabels(world);
      if (now - slow > 180) { slow = now; hooks.tick(c); }
    }

    host.dataset.sky = topic.stages[0].sky || topic.sky || 'day';
    rebuildLabels();
    size();
    aim(view(), true);
    raf = requestAnimationFrame(frame);
    hooks.stage(0);

    return {
      st: st, P: P,
      go: go, setMode: setMode, zoom: zoom,
      reset: function () { aim(view()); },
      play: function (v) {
        if (v && st.s === topic.stages.length - 1 && st.f >= 1) go(0, 0);
        st.playing = v; hooks.play(v);
      },
      scrub: function (u) {
        var i = Math.min(topic.stages.length - 1, Math.floor(u));
        go(i, u - i);
      },
      labels: function (on) { st.labels = on; },
      relabel: function () { rebuildLabels(); },
      stop: function () {
        cancelAnimationFrame(raf);
        disposeWorld(main); disposeWorld(micro);
        R.domElement.remove(); tags.remove();
        el.onpointerdown = el.onpointerup = el.onpointermove = el.onpointercancel = el.onlostpointercapture = el.onwheel = null;
      }
    };
  };

  /* small still pictures for the home cards */
  var thumbR = null;
  W.thumb = function (topic) {
    if (!thumbR) {
      thumbR = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      thumbR.setSize(320, 240, false);
    }
    var P = {};
    (topic.params || []).forEach(function (p) { P[p.k] = p.val; });
    var w = makeWorld(topic, P), s = topic.thumb || {};
    var i = s.s == null ? Math.min(2, topic.stages.length - 1) : s.s;
    var c = { t: 2.3, dt: 0.016, s: i, f: 0.7, u: i + 0.7, p: P };
    w.K.stageShow.forEach(function (x) { x[0].visible = i >= x[1] && i <= x[2]; });
    w.K.updates.forEach(function (f) { f(c); });
    var cam = new T.PerspectiveCamera(42, 4 / 3, 0.05, 400);
    var view = s.cam ? s : topic.stages[i];
    var p = W.V(view.cam), a = W.V(view.at);
    cam.position.copy(a).add(p.sub(a).multiplyScalar(s.k || 0.85));
    cam.lookAt(a);
    thumbR.render(w.scene, cam);
    var url = thumbR.domElement.toDataURL('image/png');
    disposeWorld(w);
    return url;
  };
})();
