/* Parts shared by several scenes: ground, power train, steam and micro views. */
(function () {
  var T = window.THREE, W = window.W360, rnd = W.rnd, frac = W.frac;
  var X = (W.X = {});

  /* flat ground slab with grass on top */
  X.ground = function (K, w, d, pos, o) {
    o = o || {};
    pos = pos || [0, 0, 0];
    K.box(w, 0.5, d, o.soil || '#a9825a', [pos[0], pos[1] - 0.3, pos[2]]);
    K.box(w, 0.08, d, o.top || '#86c264', [pos[0], pos[1] - 0.01, pos[2]]);
  };
  X.road = function (K, x0, x1, z, y) {
    y = y || 0;
    K.box(x1 - x0, 0.04, 0.9, '#5d6570', [(x0 + x1) / 2, y + 0.05, z]);
    for (var x = x0 + 0.4; x < x1; x += 0.9) K.box(0.4, 0.01, 0.06, '#fff', [x, y + 0.075, z]);
  };
  /* puffs of steam or smoke that rise from a point */
  X.plume = function (K, pos, color, o) {
    o = o || {};
    return K.dots(o.n || 70, color || '#ffffff', o.size || 0.75, function (i, v, c) {
      if (o.when && !o.when(c)) return false;
      var u = frac(c.t * (o.sp || 0.18) + rnd(i));
      var h = o.h || 3.2;
      v.set(pos[0] + (rnd(i + 3) - 0.5) * (0.4 + u * 1.6) + u * (o.drift == null ? 0.8 : o.drift), pos[1] + u * h, pos[2] + (rnd(i + 7) - 0.5) * (0.4 + u * 1.4));
    }, { tex: 'soft', o: o.o == null ? 0.55 : o.o, p: o.p });
  };
  X.coolingTower = function (K, pos, s, o) {
    s = s || 1;
    var g = K.lathe([[1.25 * s, 0], [0.92 * s, 0.9 * s], [0.72 * s, 1.9 * s], [0.78 * s, 2.5 * s], [0.9 * s, 3 * s]], '#d8dde3', pos, { shell: true });
    X.plume(K, [pos[0], pos[1] + 3 * s, pos[2]], '#ffffff', { size: 0.95 * s, h: 3 * s, n: 60 });
    return g;
  };
  /* wooden / concrete street pole with cross-arm */
  X.pole = function (K, pos, h) {
    h = h || 2.2;
    K.cyl(0.05, 0.07, h, '#9a8f80', [pos[0], pos[1] + h / 2, pos[2]]);
    K.box(0.06, 0.06, 0.7, '#7b6f60', [pos[0], pos[1] + h - 0.12, pos[2]]);
    return [[pos[0], pos[1] + h - 0.04, pos[2] - 0.3], [pos[0], pos[1] + h - 0.04, pos[2] + 0.3]];
  };
  /* a transformer box with cooling fins and three bushings */
  X.transformer = function (K, pos, s, o) {
    s = s || 1;
    var g = K.group(pos, o);
    K.box(1.1 * s, 0.9 * s, 0.8 * s, '#6d7d91', [0, 0.45 * s, 0], { p: g, metal: 0.4 });
    for (var i = -3; i <= 3; i++) K.box(0.06 * s, 0.7 * s, 0.14 * s, '#8796aa', [i * 0.14 * s, 0.45 * s, 0.46 * s], { p: g, metal: 0.4 });
    [-0.34, 0, 0.34].forEach(function (x) {
      for (var j = 0; j < 4; j++) K.cyl(0.08 * s, 0.08 * s, 0.05 * s, '#b85a3c', [x * s, (0.96 + j * 0.09) * s, 0], { p: g });
      K.cyl(0.025 * s, 0.025 * s, 0.45 * s, '#c9d2dc', [x * s, 1.12 * s, 0], { p: g });
    });
    return g;
  };
  /* turbine + shaft + generator in a row along x; the generator sits to the right */
  X.powerTrain = function (K, pos, s, o) {
    s = s || 1;
    o = o || {};
    var x = pos[0], y = pos[1], z = pos[2];
    var rotors = [];
    if (!o.noRotor) {
      [0, 1, 2].forEach(function (i) {
        rotors.push(K.rotor(16, 0.16 * s, (0.42 + i * 0.13) * s, '#c3ccd8', [x + i * 0.26 * s, y, z]));
      });
      K.cyl(0.78 * s, 0.56 * s, 1.0 * s, '#c5774a', [x + 0.26 * s, y, z], { rz: Math.PI / 2, shell: true, open: true });
    }
    K.cyl(0.09 * s, 0.09 * s, 2.2 * s, '#8b97a5', [x + 1.3 * s, y, z], { rz: Math.PI / 2, metal: 0.7 });
    var gen = K.generator([x + 2.4 * s, y, z], s);
    K.box(3.9 * s, 0.14, 1.5 * s, '#8a929c', [x + 1.4 * s, y - 0.9 * s, z]);
    var ang = 0;
    K.on(function (c) {
      var sp = o.speed ? o.speed(c) : 1;
      ang += c.dt * 5 * sp;
      rotors.forEach(function (r) { r.rotation.x = ang; });
      gen.spin(ang);
    });
    return { out: [x + 2.4 * s, y + 0.8 * s, z], gen: gen };
  };
  /* wires from a generator to a transformer and pylons, with moving sparks */
  X.sendOut = function (K, from, tx, o) {
    o = o || {};
    var y = o.y || 0;
    X.transformer(K, [tx[0], y, tx[1]], 1);
    var top = [tx[0], y + 1.35, tx[1]];
    var a = [from, [from[0], from[1] + 0.5, from[2]], [(from[0] + top[0]) / 2, Math.max(from[1], top[1]) + 0.6, (from[2] + top[2]) / 2], top];
    K.tube(a, 0.03, '#333d4a');
    K.flow(a, 7, '#ffd21f', 0.08, 0.5, { when: o.when });
    var p = K.pylon([tx[0] + (o.dx || 2.2), y, tx[1] + (o.dz || 0)], 3.2);
    K.wire(top, p[1], 0.2);
    K.flow([top, [(top[0] + p[1][0]) / 2, (top[1] + p[1][1]) / 2 - 0.2, (top[2] + p[1][2]) / 2], p[1]], 5, '#ffd21f', 0.08, 0.45);
  };

  /* ---------- micro views ---------- */
  var M = (W.M = {});
  function molecule(K, parent) {
    var g = K.group(null, { p: parent });
    K.ball(0.22, '#e0453c', [0, 0, 0], { p: g });
    K.ball(0.14, '#f4f6fa', [0.22, 0.13, 0], { p: g });
    K.ball(0.14, '#f4f6fa', [-0.22, 0.13, 0], { p: g });
    return g;
  }
  X.molecule = molecule;

  /* a magnet turning beside a copper wire: electrons shuffle to and fro */
  M.coil = {
    n: 'Electrons in the copper wire|铜线里的电子',
    c: 'A turning magnet pushes the free electrons in the copper one way, then the other. That to-and-fro push is alternating current.|磁铁转动时，把铜线里的自由电子一会儿推向这边、一会儿推向那边，这种来回流动就是交流电。',
    cam: [0, 2.5, 11], at: [0, 0, 0],
    build: function (K) {
      K.cyl(1.25, 1.25, 8, '#e59a57', [0, 0.4, 0], { rz: Math.PI / 2, o: 0.2, open: true });
      var mag = K.group([0, -2.4, 0]);
      K.box(0.8, 1.1, 0.8, '#d6453d', [0, 0.55, 0], { p: mag });
      K.box(0.8, 1.1, 0.8, '#2f6fd0', [0, -0.55, 0], { p: mag });
      var phase = function (c) { return Math.sin(c.t * 2.2); };
      for (var i = 0; i < 5; i++) for (var j = 0; j < 2; j++) {
        K.ball(0.34, '#c9702e', [-3.2 + i * 1.6, 0.4 + (j ? 0.45 : -0.45), j ? -0.4 : 0.4], { metal: 0.4 });
      }
      K.swarm(46, 0.11, '#3fb6ff', function (i, d, c) {
        var x = -3.8 + 7.6 * rnd(i) + phase(c) * 0.7;
        d.position.set(x, 0.4 + (rnd(i + 5) - 0.5) * 1.7 + Math.sin(c.t * 7 + i) * 0.05, (rnd(i + 11) - 0.5) * 1.7);
      }, { e: 0.9 });
      K.on(function (c) { mag.rotation.z = c.t * 2.2; });
      var ar = K.arrow([-1.5, 2.3, 0], [1.5, 2.3, 0], '#ff8a00', 0.09);
      var al = K.arrow([1.5, 2.3, 0], [-1.5, 2.3, 0], '#ff8a00', 0.09);
      K.on(function (c) { var s = Math.cos(c.t * 2.2) > 0; ar.visible = s; al.visible = !s; });
      K.label([-3, 1.9, 0], 'electron|电子');
      K.label([0, -3.9, 0], 'spinning magnet|旋转的磁铁');
      K.label([3.3, -0.9, 0], 'copper atoms|铜原子');
    }
  };

  /* liquid water heated until molecules fly away as steam */
  M.boil = {
    n: 'Water turning into steam|水变成蒸汽',
    c: 'Heat makes water molecules jiggle faster until they break free as steam, which needs far more room. The squeezed steam rushes out to push the turbine.|加热让水分子抖得越来越快，最后挣脱成为蒸汽。蒸汽需要大得多的空间，被憋住的蒸汽冲出去推动涡轮。',
    cam: [0, 1.5, 12], at: [0, 0.3, 0],
    build: function (K) {
      K.box(6.4, 0.3, 3, '#c25a35', [0, -2.9, 0], { e: 0.5 });
      K.box(6.2, 6, 0.05, '#7fc4ee', [0, 0.1, -1.6], { o: 0.18 });
      for (var i = 0; i < 54; i++) (function (i) {
        var m = molecule(K);
        var up = i % 3 === 0;
        K.on(function (c) {
          if (up) {
            var u = frac(c.t * 0.12 + rnd(i));
            m.position.set((rnd(i + 2) - 0.5) * 5.5 + Math.sin(c.t * 2 + i) * 0.5, -1.2 + u * 4.6, (rnd(i + 4) - 0.5) * 2);
          } else {
            var col = i % 9, row = Math.floor(i / 9);
            m.position.set(-2.4 + col * 0.6 + Math.sin(c.t * 6 + i) * 0.08, -2.4 + row * 0.27 + Math.cos(c.t * 7 + i * 2) * 0.09, (rnd(i) - 0.5) * 1.8);
          }
          m.rotation.z = c.t * (up ? 2 : 0.6) + i;
        });
      })(i);
      K.label([3.3, 1.8, 0], 'steam: far apart, fast|蒸汽：分得开、跑得快');
      K.label([3.3, -1.9, 0], 'liquid: close together|液体：挤在一起');
      K.label([0, -3.4, 0], 'heat|热');
    }
  };

  /* fuel + oxygen -> carbon dioxide + water, giving heat */
  M.burn = function (gas) {
    return {
      n: gas ? 'Gas burning, molecule by molecule|天然气燃烧的分子' : 'Coal burning, atom by atom|煤燃烧的原子',
      c: gas ? 'Natural gas is mostly methane. It joins with oxygen to make carbon dioxide and water, and releases heat.|天然气主要是甲烷，它和氧气结合变成二氧化碳和水，同时放出热。'
        : 'Coal is mostly carbon. Each carbon atom grabs two oxygen atoms, making carbon dioxide and releasing heat.|煤主要是碳。每个碳原子抓住两个氧原子，变成二氧化碳，同时放出热。',
      cam: [0, 1, 12], at: [0, 0, 0],
      build: function (K) {
        for (var i = 0; i < 7; i++) (function (i) {
          var g = K.group(), fuel = K.group(null, { p: g }), o1 = K.group(null, { p: g }), o2 = K.group(null, { p: g });
          K.ball(0.34, '#454a52', [0, 0, 0], { p: fuel });
          var hs = [];
          if (gas) [[0.4, 0.3, 0], [-0.4, 0.3, 0], [0, -0.3, 0.4], [0, -0.3, -0.4]].forEach(function (p) { hs.push(K.ball(0.17, '#f4f6fa', p, { p: fuel })); });
          [o1, o2].forEach(function (o) { K.ball(0.3, '#e0453c', [0, 0, 0], { p: o }); K.ball(0.3, '#e0453c', [0.42, 0, 0], { p: o }); });
          var flash = K.ball(0.7, '#ffb020', [0, 0, 0], { p: g, o: 0.4, e: 1, own: true });
          K.on(function (c) {
            var u = frac(c.t * 0.14 + i / 7), k = W.clamp((u - 0.15) / 0.35);
            g.position.set((rnd(i) - 0.5) * 7, -3.2 + u * 6.4, (rnd(i + 3) - 0.5) * 2.5);
            o1.position.set(-2.2 + k * 1.55, 0.2 * (1 - k), 0);
            o2.position.set(1.8 - k * 1.35, -0.2 * (1 - k), 0);
            flash.visible = u > 0.46 && u < 0.62;
            flash.scale.setScalar(0.6 + (u - 0.46) * 6);
            var apart = W.clamp((u - 0.52) / 0.3);
            hs.forEach(function (h, j) {
              var sx = j < 2 ? 1 : -1;
              h.position.x = (j === 0 ? 0.4 : j === 1 ? -0.4 : 0) + apart * sx * 1.4;
              h.position.y = (j < 2 ? 0.3 : -0.3) + apart * (j % 2 ? 1 : -1) * 0.9;
            });
          });
        })(i);
        K.label([0, 3.4, 0], 'black = carbon, red = oxygen|黑＝碳，红＝氧');
        K.label([0, -3.6, 0], 'orange flash = heat|橙光＝热能');
      }
    };
  };
})();
