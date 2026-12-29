/* Weather & Power 360: 3D building blocks shared by every scene. */
(function () {
  var T = window.THREE;
  var W = (window.W360 = { topics: [] });
  W.topic = function (o) { W.topics.push(o); };

  var V = (W.V = function (a) { return a.isVector3 ? a.clone() : new T.Vector3(a[0], a[1], a[2]); });
  var rnd = (W.rnd = function (i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); });
  W.clamp = function (v, a, b) { return Math.max(a == null ? 0 : a, Math.min(b == null ? 1 : b, v)); };
  W.ease = function (u) { u = W.clamp(u); return u * u * (3 - 2 * u); };
  W.frac = function (v) { return v - Math.floor(v); };

  function softTexture(inner, outer) {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    r.addColorStop(0, inner); r.addColorStop(0.55, outer); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(c);
  }
  var TEX = null;
  function textures() {
    if (TEX) return TEX;
    TEX = {
      soft: softTexture('rgba(255,255,255,1)', 'rgba(255,255,255,.62)'),
      dot: (function () {
        var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d');
        var r = g.createRadialGradient(26, 24, 3, 32, 32, 30);
        r.addColorStop(0, '#fff'); r.addColorStop(0.75, '#e8f4ff'); r.addColorStop(0.9, '#cfe2f5'); r.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = r; g.beginPath(); g.arc(32, 32, 31, 0, 7); g.fill(); return new T.CanvasTexture(c);
      })(),
      flake: (function () {
        var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d');
        g.translate(32, 32); g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineCap = 'round';
        for (var i = 0; i < 6; i++) {
          g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -28);
          g.moveTo(0, -16); g.lineTo(-7, -23); g.moveTo(0, -16); g.lineTo(7, -23); g.stroke();
        }
        return new T.CanvasTexture(c);
      })()
    };
    return TEX;
  }

  var geoCache = {};
  function geo(key, make) { return geoCache[key] || (geoCache[key] = make()); }

  /* One scene = one Kit. Everything it makes is thrown away when the scene closes. */
  W.Kit = function () {
    var K = this;
    K.root = new T.Group();
    K.updates = [];
    K.labels = [];
    K.shells = [];
    K.stageShow = [];
    var mats = {};

    function mat(color, o) {
      var key = [color, o.o, o.e, o.metal, o.rough, o.side, o.own].join('|');
      if (!o.own && mats[key]) return mats[key];
      var p = { color: color, roughness: o.rough == null ? 0.62 : o.rough, metalness: o.metal == null ? 0.04 : o.metal };
      if (o.o != null && o.o < 1) { p.transparent = true; p.opacity = o.o; p.depthWrite = o.o > 0.7; }
      if (o.e) { p.emissive = new T.Color(color); p.emissiveIntensity = o.e; }
      if (o.side) p.side = T.DoubleSide;
      var m = new T.MeshStandardMaterial(p);
      if (!o.own) mats[key] = m;
      return m;
    }
    K.mat = mat;

    function place(obj, pos, o) {
      if (pos) obj.position.set(pos[0], pos[1], pos[2]);
      if (o.rx) obj.rotation.x = o.rx;
      if (o.ry) obj.rotation.y = o.ry;
      if (o.rz) obj.rotation.z = o.rz;
      (o.p || K.root).add(obj);
      return obj;
    }
    function mesh(g, color, pos, o) {
      o = o || {};
      var m = new T.Mesh(g, mat(color, o));
      if (o.shell) { m.userData.shell = true; K.shells.push(m); }
      if (o.cast !== false && (o.o == null || o.o > 0.7)) { m.castShadow = true; }
      m.receiveShadow = o.o == null || o.o > 0.7;
      return place(m, pos, o);
    }
    K.mesh = mesh;
    K.group = function (pos, o) { return place(new T.Group(), pos, o || {}); };
    K.box = function (w, h, d, c, pos, o) { return mesh(geo('b' + [w, h, d], function () { return new T.BoxGeometry(w, h, d); }), c, pos, o); };
    K.cyl = function (r1, r2, h, c, pos, o) {
      o = o || {};
      return mesh(geo('c' + [r1, r2, h, o.open, o.seg], function () { return new T.CylinderGeometry(r1, r2, h, o.seg || 28, 1, !!o.open); }), c, pos, o.open ? Object.assign({ side: 1 }, o) : o);
    };
    K.ball = function (r, c, pos, o) {
      var n = r > 0.6 ? 32 : r > 0.15 ? 18 : 10;
      return mesh(geo('s' + r, function () { return new T.SphereGeometry(r, n, Math.round(n * 0.7)); }), c, pos, o);
    };
    K.dome = function (r, c, pos, o) {
      return mesh(geo('d' + r, function () { return new T.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2); }), c, pos, Object.assign({ side: 1 }, o || {}));
    };
    K.cone = function (r, h, c, pos, o) {
      o = o || {};
      return mesh(geo('k' + [r, h, o.seg], function () { return new T.ConeGeometry(r, h, o.seg || 28); }), c, pos, o);
    };
    K.torus = function (R, r, c, pos, o, arc) {
      return mesh(geo('t' + [R, r, arc], function () { return new T.TorusGeometry(R, r, 10, 40, arc || Math.PI * 2); }), c, pos, o);
    };
    K.lathe = function (prof, c, pos, o) {
      var pts = prof.map(function (p) { return new T.Vector2(p[0], p[1]); });
      return mesh(new T.LatheGeometry(pts, 40), c, pos, Object.assign({ side: 1 }, o || {}));
    };
    K.curve = function (pts, sharp) {
      var v = pts.map(V);
      if (!sharp) return new T.CatmullRomCurve3(v, false, 'centripetal');
      var path = new T.CurvePath();
      for (var i = 1; i < v.length; i++) path.add(new T.LineCurve3(v[i - 1], v[i]));
      return path;
    };
    K.tube = function (pts, r, c, o) {
      o = o || {};
      var cv = K.curve(pts, o.sharp);
      var m = mesh(new T.TubeGeometry(cv, Math.max(20, pts.length * (o.sharp ? 24 : 14)), r, 10, false), c, null, o);
      m.curve = cv;
      return m;
    };
    var UP = new T.Vector3(0, 1, 0);
    K.rod = function (a, b, r, c, o) {
      var A = V(a), B = V(b), d = B.clone().sub(A), L = d.length() || 0.001;
      var m = mesh(geo('r' + r, function () { return new T.CylinderGeometry(r, r, 1, 8, 1, false); }), c, null, o);
      m.position.copy(A).addScaledVector(d, 0.5);
      m.scale.y = L;
      m.quaternion.setFromUnitVectors(UP, d.normalize());
      return m;
    };
    K.arrow = function (a, b, c, r, o) {
      r = r || 0.07;
      var g = K.group(null, o), A = V(a), B = V(b), d = B.clone().sub(A), L = d.length();
      d.normalize();
      var mid = A.clone().addScaledVector(d, Math.max(0.01, L - r * 5));
      K.rod(A, mid, r, c, { p: g, e: 0.35 });
      var cone = mesh(geo('ac' + r, function () { return new T.ConeGeometry(r * 2.8, r * 5.5, 14); }), c, null, { p: g, e: 0.35 });
      cone.position.copy(B).addScaledVector(d, -r * 2.7);
      cone.quaternion.setFromUnitVectors(UP, d);
      return g;
    };
    K.on = function (fn) { K.updates.push(fn); return fn; };
    /* show obj only between two stage numbers (first stage is 0) */
    K.show = function (obj, a, b) { K.stageShow.push([obj, a, b == null ? 99 : b]); return obj; };

    /* many copies of one shape, moved by fn(i, dummy, c): return false to hide one */
    K.swarm = function (n, geometry, color, fn, o) {
      o = o || {};
      if (typeof geometry === 'number') geometry = new T.SphereGeometry(geometry, o.lo ? 8 : 12, o.lo ? 6 : 9);
      var m = new T.InstancedMesh(geometry, mat(color, Object.assign({ own: true, e: o.e == null ? 0.25 : o.e }, o)), n);
      m.frustumCulled = false;
      var dm = new T.Object3D();
      m.userData.run = function (c) {
        for (var i = 0; i < n; i++) {
          dm.position.set(0, 0, 0); dm.scale.set(1, 1, 1); dm.rotation.set(0, 0, 0);
          if (fn(i, dm, c) === false) dm.scale.set(0, 0, 0);
          dm.updateMatrix();
          m.setMatrixAt(i, dm.matrix);
        }
        m.instanceMatrix.needsUpdate = true;
      };
      (o.p || K.root).add(m);
      K.on(function (c) { if (visible(m)) m.userData.run(c); });
      return m;
    };
    function visible(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }

    /* thousands of round sprites: rain, snow, haze */
    K.dots = function (n, color, size, fn, o) {
      o = o || {};
      var g = new T.BufferGeometry(), arr = new Float32Array(n * 3);
      g.setAttribute('position', new T.BufferAttribute(arr, 3));
      var m = new T.PointsMaterial({ color: color, size: size, map: textures()[o.tex || 'dot'], transparent: true, opacity: o.o == null ? 0.95 : o.o, depthWrite: false, alphaTest: 0.02 });
      var p = new T.Points(g, m);
      p.frustumCulled = false;
      (o.p || K.root).add(p);
      var v = new T.Vector3();
      K.on(function (c) {
        if (!visible(p)) return;
        for (var i = 0; i < n; i++) {
          v.set(0, -999, 0);
          if (fn(i, v, c) === false) v.y = -999;
          arr[i * 3] = v.x; arr[i * 3 + 1] = v.y; arr[i * 3 + 2] = v.z;
        }
        g.attributes.position.needsUpdate = true;
      });
      return p;
    };
    /* glowing beads that run along a path */
    K.flow = function (pts, n, color, size, speed, o) {
      o = o || {};
      var cv = pts.getPoint ? pts : K.curve(pts, o.sharp);
      var p = K.swarm(n, size, color, function (i, d, c) {
        if (o.when && !o.when(c)) return false;
        var u = W.frac(c.t * speed + i / n);
        cv.getPointAt(u, d.position);
        if (o.jit) {
          d.position.x += (rnd(i) - 0.5) * o.jit; d.position.y += (rnd(i + 9) - 0.5) * o.jit; d.position.z += (rnd(i + 17) - 0.5) * o.jit;
        }
      }, { e: 0.8, lo: true, p: o.p, o: o.o });
      return p;
    };

    /* soft, fluffy cloud made of many sprites */
    K.cloud = function (pos, rx, ry, rz, n, color, o) {
      o = o || {};
      var g = K.group(pos, o), list = [], seed = o.seed || 1;
      var base = o.o == null ? 0.82 : o.o;
      for (var i = 0; i < n; i++) {
        var u = rnd(i * 3 + seed) * 2 - 1, a = rnd(i * 3 + 1 + seed) * 6.283, rr = Math.cbrt(rnd(i * 3 + 2 + seed));
        var s = Math.sqrt(1 - u * u);
        var x = Math.cos(a) * s * rr * rx, y = u * rr * ry, z = Math.sin(a) * s * rr * rz;
        if (o.flat && y < -ry * 0.35) y = -ry * 0.35 + rnd(i + 40) * 0.15;
        var shade = new T.Color(color);
        shade.multiplyScalar(0.8 + 0.22 * W.clamp((y / ry + 1) / 1.6));
        var sm = new T.SpriteMaterial({ map: textures().soft, color: shade, transparent: true, opacity: base, depthWrite: false });
        var sp = new T.Sprite(sm);
        var size = (o.size || Math.min(rx, ry, rz) * 1.25) * (0.7 + rnd(i + 5) * 0.7);
        sp.position.set(x, y, z); sp.scale.set(size, size, 1);
        g.add(sp); list.push(sp);
      }
      g.userData.cloud = { list: list, base: base };
      K.shells.push(g);
      K.on(function (c) {
        for (var i = 0; i < list.length; i++) list[i].material.rotation = Math.sin(c.t * 0.15 + i) * 0.3;
      });
      return g;
    };
    K.fade = function (cloud, k) {
      var u = cloud.userData.cloud;
      u.k = k;
      u.list.forEach(function (s) { s.material.opacity = u.base * k * (u.ghost ? 0.16 : 1); });
    };
    K.tint = function (cloud, color) {
      cloud.userData.cloud.list.forEach(function (s, i) { s.material.color.set(color).multiplyScalar(0.82 + rnd(i) * 0.2); });
    };

    /* rolling ground coloured by height */
    K.terrain = function (w, d, hfn, cfn, o) {
      o = o || {};
      var sx = o.sx || 90, sz = o.sz || 60;
      var g = new T.PlaneGeometry(w, d, sx, sz);
      g.rotateX(-Math.PI / 2);
      var p = g.attributes.position, col = new Float32Array(p.count * 3), cc = new T.Color();
      for (var i = 0; i < p.count; i++) {
        var x = p.getX(i), z = p.getZ(i), y = hfn(x, z);
        p.setY(i, y);
        cc.set(cfn ? cfn(x, y, z) : '#7cb95b');
        cc.multiplyScalar(0.93 + rnd(i) * 0.12);
        col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b;
      }
      g.setAttribute('color', new T.BufferAttribute(col, 3));
      g.computeVertexNormals();
      var m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
      m.receiveShadow = true;
      (o.p || K.root).add(m);
      return m;
    };
    /* water surface with small moving waves */
    K.water = function (w, d, pos, color, o) {
      o = o || {};
      var g = new T.PlaneGeometry(w, d, o.sx || 40, o.sz || 24);
      g.rotateX(-Math.PI / 2);
      var m = new T.Mesh(g, new T.MeshStandardMaterial({ color: color || '#2f93d8', transparent: true, opacity: o.o == null ? 0.86 : o.o, roughness: 0.18, metalness: 0.25, side: T.DoubleSide }));
      place(m, pos, o);
      var p = g.attributes.position, amp = o.amp == null ? 0.05 : o.amp;
      K.on(function (c) {
        for (var i = 0; i < p.count; i++) {
          var x = p.getX(i), z = p.getZ(i);
          p.setY(i, (Math.sin(x * 2.1 + c.t * 1.8) + Math.cos(z * 2.7 + c.t * 1.3)) * amp);
        }
        p.needsUpdate = true;
        g.computeVertexNormals();
      });
      return m;
    };

    K.tree = function (pos, s, o) {
      s = s || 1;
      var g = K.group(pos, o);
      K.cyl(0.07 * s, 0.11 * s, 0.6 * s, '#7c5433', [0, 0.3 * s, 0], { p: g });
      K.ball(0.36 * s, '#3c8f4d', [0, 0.82 * s, 0], { p: g });
      K.ball(0.27 * s, '#4ca55a', [-0.24 * s, 0.68 * s, 0.05], { p: g });
      K.ball(0.26 * s, '#469c52', [0.24 * s, 0.7 * s, -0.05], { p: g });
      return g;
    };
    K.pine = function (pos, s, o) {
      s = s || 1;
      var g = K.group(pos, o);
      K.cyl(0.07 * s, 0.09 * s, 0.35 * s, '#6f4a2e', [0, 0.17 * s, 0], { p: g });
      for (var i = 0; i < 3; i++) K.cone((0.42 - i * 0.09) * s, 0.55 * s, '#2f7a52', [0, (0.55 + i * 0.3) * s, 0], { p: g });
      return g;
    };
    /* a house with see-through-able walls and roof */
    K.house = function (pos, o) {
      o = o || {};
      var g = K.group(pos, o), w = o.w || 2.4, h = o.h || 1.5, d = o.d || 1.8;
      K.box(w + 0.2, 0.12, d + 0.2, '#b9b2a6', [0, 0.06, 0], { p: g });
      K.box(w, h, 0.08, o.wall || '#f4ddae', [0, h / 2 + 0.1, -d / 2], { p: g, shell: true });
      K.box(w, h, 0.08, o.wall || '#f4ddae', [0, h / 2 + 0.1, d / 2], { p: g, shell: true });
      K.box(0.08, h, d, o.wall || '#efd39d', [-w / 2, h / 2 + 0.1, 0], { p: g, shell: true });
      K.box(0.08, h, d, o.wall || '#efd39d', [w / 2, h / 2 + 0.1, 0], { p: g, shell: true });
      if (o.gable) {
        var rh = o.gable, half = d / 2 + 0.2, len = Math.sqrt(half * half + rh * rh), an = Math.atan(rh / half);
        [1, -1].forEach(function (s) { K.box(w + 0.3, 0.09, len, o.roof || '#c4532a', [0, h + 0.1 + rh / 2, s * half / 2], { p: g, rx: s * an, shell: true }); });
        var tri = new T.Shape(); tri.moveTo(-d / 2, 0); tri.lineTo(d / 2, 0); tri.lineTo(0, rh * (d / 2) / half); tri.closePath();
        var tg = new T.ShapeGeometry(tri);
        [-1, 1].forEach(function (s) { mesh(tg, '#efd39d', [s * w / 2, h + 0.1, 0], { p: g, ry: Math.PI / 2, side: 1, shell: true }); });
      } else {
        var roof = K.cone(Math.max(w, d) * 0.76, h * 0.62, o.roof || '#c4532a', [0, h + 0.1 + h * 0.31, 0], { p: g, seg: 4, ry: Math.PI / 4, shell: true });
        roof.scale.z = d / w * 1.05;
      }
      K.box(0.42, 0.82, 0.05, '#7d4c2c', [o.doorX || 0, 0.52, d / 2 + 0.05], { p: g, shell: true });
      [-0.72, 0.72].forEach(function (x) {
        K.box(0.45, 0.4, 0.05, '#8fd3ff', [x * w / 2.4, 0.95, d / 2 + 0.05], { p: g, e: 0.15, shell: true });
        K.box(0.5, 0.04, 0.07, '#fff', [x * w / 2.4, 0.73, d / 2 + 0.06], { p: g, shell: true });
      });
      return g;
    };
    /* steel pylon with cross-arms; returns the wire attachment points */
    K.pylon = function (pos, h, o) {
      h = h || 3;
      var g = K.group(pos, o), c = '#8a96a6', w = h * 0.18, t = h * 0.045;
      [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (s) { K.rod([s[0] * w, 0, s[1] * w], [s[0] * t, h, s[1] * t], 0.025, c, { p: g, metal: 0.5 }); });
      for (var i = 0; i < 4; i++) {
        var a = i / 4, b = (i + 1) / 4, wa = w + (t - w) * a, wb = w + (t - w) * b;
        [[1], [-1]].forEach(function (s) {
          K.rod([-wa, h * a, s[0] * wa], [wb, h * b, s[0] * wb], 0.012, c, { p: g });
          K.rod([wa, h * a, s[0] * wa], [-wb, h * b, s[0] * wb], 0.012, c, { p: g });
        });
      }
      var pts = [];
      [[h * 0.98, 0.5], [h * 0.82, 0.62]].forEach(function (a) {
        K.rod([0, a[0], -a[1] * h * 0.4], [0, a[0], a[1] * h * 0.4], 0.028, c, { p: g });
        [-1, 1].forEach(function (s) {
          var z = s * a[1] * h * 0.4;
          K.rod([0, a[0], z], [0, a[0] - 0.16, z], 0.03, '#cfe7f2', { p: g });
          pts.push([pos[0], pos[1] + a[0] - 0.17, pos[2] + z]);
        });
      });
      return pts;
    };
    K.wire = function (a, b, sag, color, r) {
      var mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - (sag == null ? 0.25 : sag), (a[2] + b[2]) / 2];
      return K.tube([a, mid, b], r || 0.015, color || '#333d4a', { cast: false });
    };
    K.person = function (pos, color, s, o) {
      s = s || 1;
      var g = K.group(pos, o);
      [-0.09, 0.09].forEach(function (x) { K.cyl(0.06 * s, 0.06 * s, 0.42 * s, '#3b475c', [x * s, 0.21 * s, 0], { p: g }); });
      K.cyl(0.14 * s, 0.19 * s, 0.46 * s, color || '#e8694a', [0, 0.65 * s, 0], { p: g });
      K.ball(0.17 * s, '#f0c097', [0, 1.05 * s, 0], { p: g });
      K.dome(0.18 * s, '#4a2f20', [0, 1.08 * s, 0], { p: g });
      [-1, 1].forEach(function (x) { K.rod([x * 0.16 * s, 0.82 * s, 0], [x * 0.3 * s, 0.55 * s, 0], 0.045 * s, '#f0c097', { p: g }); });
      return g;
    };
    K.blades = function (n, len, wid, c, pos, o) {
      var g = K.group(pos, o);
      for (var i = 0; i < n; i++) {
        var arm = K.group(null, { p: g });
        arm.rotation.z = (i / n) * Math.PI * 2;
        var b = K.cone(wid, len, c, [0, len / 2, 0], { p: arm, seg: 12 });
        b.scale.z = 0.18;
        b.rotation.y = 0.35;
      }
      K.ball(wid * 0.9, '#d9dee5', [0, 0, 0.02], { p: g });
      return g;
    };
    /* a turbine-style wheel lying on a shaft along x */
    K.rotor = function (n, r0, r1, c, pos, o) {
      var g = K.group(pos, o);
      for (var i = 0; i < n; i++) {
        var a = (i / n) * Math.PI * 2, m = (r0 + r1) / 2;
        var b = K.box(0.07, r1 - r0, 0.16, c, [0, Math.cos(a) * m, Math.sin(a) * m], { p: g, metal: 0.6, rough: 0.35 });
        b.rotation.x = a;
        b.rotation.y = 0.5;
      }
      K.cyl(r0, r0, 0.18, '#5b6675', [0, 0, 0], { p: g, rz: Math.PI / 2, metal: 0.6 });
      return g;
    };
    /* copper coil around an axis */
    K.coil = function (pos, r, len, turns, axis, c, tube, o) {
      var pts = [];
      for (var i = 0; i <= turns * 12; i++) {
        var a = (i / 12) * Math.PI * 2, u = (i / (turns * 12)) * len - len / 2, x = Math.cos(a) * r, y = Math.sin(a) * r;
        var p = axis === 'x' ? [u, x, y] : axis === 'y' ? [x, u, y] : [x, y, u];
        pts.push([p[0] + pos[0], p[1] + pos[1], p[2] + pos[2]]);
      }
      return K.tube(pts, tube || 0.04, c || '#d9822b', Object.assign({ metal: 0.5, rough: 0.35 }, o || {}));
    };
    /* generator: spinning magnet inside coils, axis along x. Returns update(angle) */
    K.generator = function (pos, s, o) {
      s = s || 1;
      var g = K.group(pos, o);
      K.cyl(0.78 * s, 0.78 * s, 1.3 * s, '#3f9a72', [0, 0, 0], { p: g, rz: Math.PI / 2, shell: true, open: true });
      [-1, 1].forEach(function (k) { K.torus(0.78 * s, 0.05 * s, '#2f7a58', [k * 0.65 * s, 0, 0], { p: g, ry: Math.PI / 2 }); });
      for (var i = 0; i < 6; i++) {
        var a = (i / 6) * Math.PI * 2;
        var c = K.coil([0, 0, 0], 0.13 * s, 0.9 * s, 9, 'x', '#d9822b', 0.03 * s, { p: g });
        c.position.set(0, Math.cos(a) * 0.6 * s, Math.sin(a) * 0.6 * s);
      }
      var mag = K.group(null, { p: g });
      K.box(0.9 * s, 0.34 * s, 0.3 * s, '#d6453d', [0, 0.17 * s, 0], { p: mag });
      K.box(0.9 * s, 0.34 * s, 0.3 * s, '#2f6fd0', [0, -0.17 * s, 0], { p: mag });
      K.cyl(0.07 * s, 0.07 * s, 1.9 * s, '#9aa4b2', [0, 0, 0], { p: mag, rz: Math.PI / 2, metal: 0.7 });
      return { g: g, spin: function (a) { mag.rotation.x = a; } };
    };
    K.label = function (pos, text, o) {
      var l = { pos: pos.isObject3D ? pos : V(pos), text: text, o: o || {} };
      K.labels.push(l);
      return l;
    };
    K.sun = function (pos, r) {
      var g = K.group(pos);
      var m = new T.Mesh(new T.SphereGeometry(r || 0.9, 28, 20), new T.MeshBasicMaterial({ color: '#ffd12e' }));
      g.add(m);
      var sp = new T.Sprite(new T.SpriteMaterial({ map: textures().soft, color: '#ffe680', transparent: true, opacity: 0.7, depthWrite: false }));
      sp.scale.set((r || 0.9) * 5, (r || 0.9) * 5, 1);
      g.add(sp);
      K.on(function (c) { var k = 1 + Math.sin(c.t * 2) * 0.05; sp.scale.set((r || 0.9) * 5 * k, (r || 0.9) * 5 * k, 1); });
      return g;
    };
    /* jagged lightning between two points; call .strike() for a new shape */
    K.bolt = function (a, b, color, o) {
      var g = K.group(null, o), A = V(a), B = V(b), seed = 3;
      var m = new T.MeshBasicMaterial({ color: color || '#fffbe0' });
      var glow = new T.MeshBasicMaterial({ color: '#8fb4ff', transparent: true, opacity: 0.28, depthWrite: false });
      var unit = geo('bolt', function () { return new T.CylinderGeometry(1, 1, 1, 6, 1, true); });
      function seg(p, q, r) {
        var d = q.clone().sub(p), L = d.length() || 0.001;
        [[r, m], [r * 3.5, glow]].forEach(function (s) {
          var x = new T.Mesh(unit, s[1]);
          x.position.copy(p).addScaledVector(d, 0.5);
          x.scale.set(s[0], L, s[0]);
          x.quaternion.setFromUnitVectors(UP, d.clone().normalize());
          g.add(x);
        });
      }
      g.strike = function (upto) {
        while (g.children.length) g.remove(g.children[0]);
        var n = 14, prev = A.clone(), L = A.distanceTo(B);
        for (var i = 1; i <= Math.round(n * (upto == null ? 1 : upto)); i++) {
          var p = A.clone().lerp(B, i / n);
          if (i < n) { p.x += (rnd(seed++) - 0.5) * L * 0.13; p.z += (rnd(seed++) - 0.5) * L * 0.13; }
          seg(prev, p, 0.05);
          if (i % 3 === 1 && i < n - 2) {
            var q = p.clone().add(new T.Vector3((rnd(seed++) - 0.5) * L * 0.3, -L * 0.1, (rnd(seed++) - 0.5) * L * 0.3));
            seg(p, q, 0.016);
          }
          prev = p;
        }
      };
      g.strike();
      return g;
    };
  };
  W.textures = textures;
})();
