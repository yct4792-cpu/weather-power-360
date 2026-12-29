/* Rain and snow. */
(function () {
  var T = window.THREE, W = window.W360, X = W.X, rnd = W.rnd, frac = W.frac;

  /* ================= RAIN ================= */
  function hill(x, z) {
    var y = 0;
    y += 4.4 * Math.exp(-((x - 8.2) * (x - 8.2) / 7 + (z + 1.6) * (z + 1.6) / 9));
    y += 2.4 * Math.exp(-((x - 4.6) * (x - 4.6) / 4 + (z + 3.4) * (z + 3.4) / 6));
    y += x > -1.6 ? 0.35 : -0.9;
    /* river bed running from the mountain to the sea */
    var rz = 1.4 + Math.sin(x * 0.7) * 0.5;
    if (x > -2.2 && x < 7.4) y = Math.min(y, y * Math.min(1, Math.abs(z - rz) / 1.1) - 0.16 * Math.max(0, 1 - Math.abs(z - rz) / 0.6) + (Math.abs(z - rz) < 0.6 ? 0.08 : 0));
    return y;
  }
  var CLOUD = [1.6, 6.3, -0.6];

  W.topic({
    id: 'rain', cat: 'sky', e: '🌧️', n: 'How rain forms|雨是怎样形成的', t: 'From sea, to cloud, to raindrop|从大海到云，再到雨滴',
    sky: 'day',
    params: [{ k: 'sun', n: 'Sunshine|阳光强弱', min: 0.2, max: 1.6, step: 0.1, val: 1 }],
    build: function (K, P) {
      X.ground(K, 25, 10, [0.3, -0.75, -0.5], { top: '#c9b487' });
      K.terrain(25, 10, hill, function (x, y) { return x < -1.6 ? '#cdb98a' : y > 3.4 ? '#8b7d6b' : y > 1.9 ? '#4f8f4a' : '#7fc05c'; }, { sx: 120, sz: 60 }).position.z = -0.5;
      K.water(10.6, 10, [-6.9, 0.02, -0.5], '#2a86cf', { amp: 0.06, o: 0.88 });
      var river = [[6.8, 2.2, 0.1], [5.4, 0.9, 0.95], [3.6, 0.36, 1.5], [1.6, 0.27, 1.55], [-0.4, 0.2, 0.9], [-2.4, 0.08, 0.8]];
      K.tube(river, 0.13, '#3f9fe0', { e: 0.15 });
      K.flow(river, 22, '#d9f2ff', 0.06, 0.12);
      var ug = [[7.6, 1.5, 3.6], [5.5, -0.2, 4.4], [2, -0.6, 4.55], [-2.4, -0.55, 4.55]];
      K.flow(ug, 26, '#2a9df0', 0.085, 0.07, { when: function (c) { return c.s >= 6; } });
      K.label([3, -0.6, 4.6], 'groundwater|地下水', { s: [6, 6] });
      for (var i = 0; i < 46; i++) {
        var x = -0.8 + rnd(i) * 11, z = -4.6 + rnd(i + 50) * 7.8;
        if (Math.abs(z - 1.4) < 1.3) continue;
        (hill(x, z) > 1.6 ? K.pine : K.tree)([x, hill(x, z) - 0.04, z - 0.5], 0.5 + rnd(i + 9) * 0.35);
      }
      K.house([1.2, hill(1.2, 3.4) - 0.05, 2.9], { w: 1.2, h: 0.7, d: 0.9 });
      K.person([2.3, hill(2.3, 3.5), 3.1], '#e8694a', 0.6);
      var sun = K.sun([-8.6, 8.2, -3.5], 0.85);
      K.on(function () { sun.scale.setScalar(0.6 + P.sun * 0.4); });

      /* evaporation from sea and leaves */
      K.dots(420, '#bfe6ff', 0.17, function (i, v, c) {
        if (i > 420 * Math.min(1, P.sun * 0.65)) return false;
        var u = frac(c.t * (0.07 + P.sun * 0.04) + rnd(i));
        var leaf = i % 6 === 0;
        var x0 = leaf ? 1 + rnd(i + 2) * 8 : -10.5 + rnd(i + 2) * 8, z0 = -4 + rnd(i + 4) * 7;
        var k = W.ease((u - 0.5) / 0.5);
        v.set(x0 + (CLOUD[0] - x0) * k + Math.sin(c.t * 2 + i) * 0.14, (leaf ? hill(x0, z0) + 0.5 : 0.1) + u * 5.6 * (1 - k) + (CLOUD[1] - 0.6) * k * u, z0 + (CLOUD[2] - z0) * k);
      }, { o: 0.8 });
      /* warm air arrows */
      for (var a = 0; a < 4; a++) (function (a) {
        var ar = K.arrow([-8 + a * 1.9, 0.8, 1.8], [-7.7 + a * 1.9, 2.6, 1.8], '#ff7a30', 0.07);
        K.show(ar, 1, 2);
        K.on(function (c) { ar.position.y = frac(c.t * 0.35 + a * 0.23) * 1.4; });
      })(a);
      K.label([-6, 4.4, 1.8], 'warm air rises|暖空气上升', { s: [1, 1] });
      K.label([-6.5, 1.3, 2.6], 'water turns into vapour|水变成水汽', { s: [0, 0] });
      K.label([-8.6, 9.3, -3.5], 'the Sun|太阳', { s: [0, 1] });
      K.label([6, 3.6, 0.5], 'trees breathe out water too|树叶也放出水汽', { s: [0, 0] });

      /* the cloud */
      var low = K.cloud([CLOUD[0], CLOUD[1], CLOUD[2]], 3.1, 0.85, 1.7, 80, '#ffffff', { flat: true, o: 0.66, size: 1.6 });
      var high = K.cloud([CLOUD[0] + 0.4, CLOUD[1] + 1.6, CLOUD[2]], 1.9, 1.3, 1.2, 46, '#ffffff', { o: 0.62, size: 1.45, seed: 9 });
      var lastDark = -1;
      K.on(function (c) {
        var grow = c.s < 2 ? 0 : c.s === 2 ? W.ease(c.f * 1.6) : 1;
        low.visible = grow > 0.01; high.visible = c.s >= 3;
        K.fade(low, grow); K.fade(high, c.s === 3 ? W.ease(c.f * 1.4) : 1);
        low.scale.setScalar(0.5 + grow * 0.5);
        var dark = c.s >= 5 ? 1 : 0;
        if (dark !== lastDark) { lastDark = dark; K.tint(low, dark ? '#8793a6' : '#ffffff'); K.tint(high, dark ? '#aab4c4' : '#ffffff'); }
        K.dim = c.s === 5 ? 0.45 : 0;
      });
      /* droplets inside the cloud */
      K.dots(260, '#3aa8ff', 0.14, function (i, v, c) {
        if (c.s < 2 || c.s > 5) return false;
        var sw = c.t * (0.3 + rnd(i) * 0.5) + i;
        v.set(CLOUD[0] + (rnd(i + 1) - 0.5) * 5 + Math.cos(sw) * 0.35, CLOUD[1] - 0.4 + rnd(i + 2) * 1.2 + Math.sin(sw * 1.3) * 0.3, CLOUD[2] + (rnd(i + 3) - 0.5) * 2.6 + Math.sin(sw) * 0.3);
      });
      K.dots(150, '#ffffff', 0.2, function (i, v, c) {
        if (c.s < 4 || c.s > 5) return false;
        v.set(CLOUD[0] + 0.4 + (rnd(i + 8) - 0.5) * 3 + Math.sin(c.t * 0.6 + i) * 0.2, CLOUD[1] + 1.1 + rnd(i + 9) * 1.6 + Math.cos(c.t * 0.8 + i) * 0.12, CLOUD[2] + (rnd(i + 10) - 0.5) * 1.8);
      }, { tex: 'flake' });
      [-1.1, 0.5, 2.1].forEach(function (dx, j) {
        var up = K.arrow([CLOUD[0] + dx, 4.8, CLOUD[2]], [CLOUD[0] + dx, 7.4 + (j === 1 ? 0.9 : 0), CLOUD[2]], '#ff7a30', 0.08);
        K.xray(up);
        K.on(function (c) { up.visible = K.isX && c.s >= 2 && c.s <= 4; });
      });
      var zero = K.box(6, 0.02, 3.2, '#7aa7ff', [CLOUD[0] + 0.3, CLOUD[1] + 0.95, CLOUD[2]], { o: 0.22 });
      K.show(zero, 4, 4);
      K.label([CLOUD[0] + 3.4, CLOUD[1] + 0.95, CLOUD[2]], '0 °C line, about 5 km up here|0 °C 高度，热带约 5 公里', { s: [4, 4] });
      K.label([CLOUD[0] - 0.4, CLOUD[1] + 2.9, CLOUD[2]], 'ice crystals|冰晶', { s: [4, 4] });
      K.label([CLOUD[0] - 2.6, CLOUD[1] - 0.9, CLOUD[2] + 1], 'tiny droplets|小水滴', { s: [2, 3] });
      K.label([CLOUD[0] + 2.6, CLOUD[1] + 0.2, CLOUD[2] + 1], 'droplets collide|水滴相撞', { s: [3, 3], i: 'Big drops fall faster than tiny ones, so they bump into them and join up. In warm tropical clouds this makes most of the rain.|大水滴落得比小水滴快，一路撞上它们、合在一起。热带暖云里的雨大多就是这样来的。' });

      /* rain */
      var rain = function (i, v, c) {
        if (c.s < 5) return false;
        if (c.s === 6 && i % 3) return false;
        var u = frac(c.t * (0.75 + rnd(i) * 0.3) + rnd(i + 5));
        var x = CLOUD[0] + (rnd(i + 1) - 0.5) * 5.4 + 0.5, z = CLOUD[2] + (rnd(i + 2) - 0.5) * 3.4;
        var g = Math.max(0.05, hill(x, z + 0.5));
        v.set(x + u * 0.4, 5.7 - u * (5.7 - g), z);
      };
      K.dots(520, '#2b8fe6', 0.13, rain);
      /* splashes */
      for (var r = 0; r < 14; r++) (function (r) {
        var x = CLOUD[0] - 2 + rnd(r + 70) * 5.4, z = CLOUD[2] - 1.2 + rnd(r + 90) * 2.8;
        var ring = K.torus(0.2, 0.02, '#ffffff', [x, Math.max(0.06, hill(x, z + 0.5)) + 0.03, z], { rx: Math.PI / 2, own: true, o: 0.7 });
        K.on(function (c) { var u = frac(c.t * 1.6 + rnd(r)); ring.visible = c.s === 5; ring.scale.setScalar(0.2 + u * 1.4); ring.material.opacity = 0.8 * (1 - u); });
      })(r);
      K.label([-3.6, 0.6, 2.4], 'river back to the sea|河水流回大海', { s: [6, 6] });
      K.label([7.4, 4.9, -1.6], 'mountain catches rain|高山拦住雨云', { s: [6, 6] });
      K.on(function (c) { K.isX = K.xrayOn; });
    },
    stages: [
      { n: 'Sun lifts water|太阳蒸发水', c: 'Sunshine heats seas, rivers and leaves. Fast water molecules escape into the air as invisible water vapour.|阳光晒热大海、河流和树叶，跑得快的水分子飞到空气里，变成看不见的水汽。', cam: [0, 6, 23], at: [-1.4, 3, 0], micro: 'evap', r: [['Sea surface|海面', 'about 29 °C|约 29 °C'], ['Water state|状态', 'liquid → gas|液体 → 气体']] },
      { n: 'Warm air rises|暖空气上升', c: 'Warm moist air is lighter, so it floats upward. Higher up the pressure is lower, the air spreads out and cools.|又暖又湿的空气比较轻，于是往上飘。越高气压越低，空气膨胀，温度下降。', cam: [-2, 5, 21], at: [-2.4, 3.4, 0], r: [['At sea level|海平面', '30 °C'], ['1 km up|1 公里高', 'about 23 °C|约 23 °C']] },
      { n: 'Cloud is born|云诞生了', c: 'Cool air cannot hold as much vapour. The vapour condenses on specks of dust and sea salt, making billions of tiny droplets: a cloud.|冷空气装不下那么多水汽。水汽凝结在灰尘和海盐微粒上，变成数不清的小水滴，这就是云。', cam: [1, 7, 16], at: [1.6, 5.8, 0], micro: 'condense', r: [['Cloud base|云底', 'about 1 km|约 1 公里'], ['Droplet size|水滴大小', '0.01–0.02 mm']] },
      { n: 'Droplets join up|水滴越长越大', c: 'Inside the cloud, rising air tosses droplets around. They bump into each other and merge. About a million cloud droplets make one raindrop.|云里的上升气流把小水滴抛来抛去，它们相撞合并。大约一百万个云滴才能合成一个雨滴。', cam: [2.6, 7.4, 12.5], at: [1.8, 6.6, -0.4], micro: 'merge', r: [['Droplets per raindrop|合成一个雨滴', 'about 1,000,000|约一百万个'], ['Up-draught|上升气流', 'a few m/s|每秒几米']] },
      { n: 'Ice up high|高处结冰', c: 'Tall clouds reach freezing height. Ice crystals there steal vapour from the droplets and grow big and heavy.|高高的云伸到零下的地方。那里的冰晶“抢走”水滴周围的水汽，越长越大、越重。', cam: [3, 9.5, 14], at: [2, 7.4, -0.5], micro: 'ice', r: [['Cloud top|云顶', '−20 °C or colder|−20 °C 以下'], ['Height|高度', '6–12 km']] },
      { n: 'It rains!|下雨啦！', c: 'When drops grow too heavy for the rising air to hold, they fall. Ice melts on the way down and lands as rain.|水滴重到上升气流托不住时就掉下来。冰晶在下落途中融化，落地就是雨。', cam: [-1, 5.5, 20], at: [1.4, 3.6, 0], micro: 'drop', r: [['Raindrop size|雨滴大小', '0.5–5 mm'], ['Falling speed|下落速度', '2–9 m/s']] },
      { n: 'Home again|回到大地和大海', c: 'Rain runs into rivers, soaks into the ground and is drunk by plants. It flows back to the sea and the water cycle starts again.|雨水汇进河流、渗入地下、被植物喝掉，最后流回大海，水循环又开始了。', cam: [2, 7.5, 21], at: [1, 1.4, 0.5], r: [['Water cycle|水循环', 'never ends|永不停止']] }
    ],
    micro: {
      evap: {
        n: 'Molecules leaving the water|分子飞出水面', c: 'Each molecule is two hydrogen atoms and one oxygen atom. The fastest ones break free from the surface.|每个水分子由两个氢原子和一个氧原子组成。跑得最快的会挣脱水面飞走。', cam: [0, 2, 12], at: [0, 0, 0],
        build: function (K, P) {
          K.box(8, 0.04, 3.4, '#4fb0ee', [0, -0.55, 0], { o: 0.3 });
          for (var i = 0; i < 60; i++) (function (i) {
            var m = X.molecule(K), fly = i % 4 === 0;
            K.on(function (c) {
              if (fly) {
                var u = frac(c.t * 0.08 * (0.5 + P.sun) + rnd(i));
                m.position.set((rnd(i + 1) - 0.5) * 7 + Math.sin(c.t + i) * u, -0.5 + u * 4.6, (rnd(i + 2) - 0.5) * 2.6);
              } else m.position.set(-3.6 + (i % 12) * 0.65 + Math.sin(c.t * 3 * P.sun + i) * 0.12, -0.9 - Math.floor(i / 12) * 0.42 + Math.cos(c.t * 4 + i) * 0.1, (rnd(i) - 0.5) * 2);
              m.rotation.z = Math.sin(c.t + i) * 2;
            });
          })(i);
          K.label([3.4, 2.4, 0], 'water vapour (gas)|水汽（气体）');
          K.label([3.4, -2.3, 0], 'liquid water|液态水');
        }
      },
      condense: {
        n: 'A droplet grows on dust|尘粒上长出水滴', c: 'Vapour needs something to sit on. A speck of dust or sea salt is the seed; molecules pile onto it and make a droplet.|水汽需要一个落脚点。灰尘或海盐微粒就是“种子”，水分子一层层聚上去，变成小水滴。', cam: [0, 1.5, 11], at: [0, 0, 0],
        build: function (K) {
          var seed = K.ball(0.7, '#a98b66', [0, 0, 0], { rough: 1 });
          for (var i = 0; i < 9; i++) K.ball(0.24, '#98795a', [Math.cos(i * 2.4) * 0.55, Math.sin(i * 1.7) * 0.5, Math.sin(i * 3.1) * 0.55]);
          var drop = K.ball(1, '#69bdf5', [0, 0, 0], { o: 0.34, own: true, rough: 0.1 });
          for (var j = 0; j < 46; j++) (function (j) {
            var m = X.molecule(K);
            K.on(function (c) {
              var u = frac(c.t * 0.11 + rnd(j)), R = 1 + W.ease(c.f) * 1.1;
              var th = rnd(j + 1) * 6.28, ph = Math.acos(rnd(j + 2) * 2 - 1), r = R * 0.85 + (1 - W.ease(u * 1.6)) * 4.2;
              m.position.set(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th));
              m.rotation.z = c.t + j;
            });
          })(j);
          K.on(function (c) { drop.scale.setScalar(1.1 + W.ease(c.f) * 1.2); seed.rotation.y = c.t * 0.3; });
          K.label([0, -1.1, 1], 'dust speck (seed)|尘粒（凝结核）');
          K.label([3.5, 2.2, 0], 'vapour arriving|水汽飞来');
        }
      },
      merge: {
        n: 'Big drop catches small ones|大滴追上小滴', c: 'A bigger droplet falls faster, sweeps up the little ones in its path and grows.|大一点的水滴落得快，把路上的小水滴一个个“吃掉”，越变越大。', cam: [0, 0, 13], at: [0, 0, 0],
        build: function (K) {
          var big = K.ball(1, '#4fb0ee', [0, 0, 0], { o: 0.72, own: true, rough: 0.1 });
          var small = [];
          for (var i = 0; i < 40; i++) small.push(K.ball(0.14 + rnd(i) * 0.14, '#8ed0ff', [0, 0, 0], { o: 0.8, rough: 0.1 }));
          K.on(function (c) {
            var u = frac(c.t / 9), y = 3.4 - u * 5.6, x = Math.sin(c.t * 0.9) * 0.6;
            big.position.set(x, y, 0);
            big.scale.setScalar(0.45 + u * 0.95);
            small.forEach(function (s, i) {
              var sy = 3 - rnd(i + 3) * 6 + Math.sin(c.t + i) * 0.1, sx = (rnd(i + 9) - 0.5) * (i % 2 ? 6 : 1.6);
              var eaten = sy > y - 0.4 && Math.abs(sx - x) < 1.1;
              s.visible = !eaten;
              s.position.set(sx, sy, (rnd(i + 12) - 0.5) * 1.2);
            });
          });
          K.label([3.2, 2.6, 0], 'slow tiny droplets|慢慢飘的小水滴');
          K.label([-3.2, -2.4, 0], 'growing drop|越来越大的水滴');
        }
      },
      ice: {
        n: 'Ice grows, droplets shrink|冰晶长大，水滴缩小', c: 'In freezing clouds some droplets stay liquid below 0 °C. Vapour moves from them onto ice crystals, so the crystals grow.|零下的云里，有些水滴仍是液体。水汽从水滴跑到冰晶上，冰晶就越长越大。', cam: [0, 0, 13], at: [0, 0, 0],
        build: function (K) {
          var ice = K.group();
          K.cyl(0.55, 0.55, 0.18, '#e8f6ff', [0, 0, 0], { p: ice, seg: 6, rx: Math.PI / 2, o: 0.95 });
          for (var i = 0; i < 6; i++) {
            var arm = K.group(null, { p: ice });
            arm.rotation.z = i * Math.PI / 3;
            K.box(0.16, 2.2, 0.14, '#dff1ff', [0, 1.3, 0], { p: arm, e: 0.25 });
            [0.9, 1.5].forEach(function (y) {
              K.box(0.1, 0.75, 0.1, '#cfe9ff', [0.26, y + 0.25, 0], { p: arm, rz: -0.8 });
              K.box(0.1, 0.75, 0.1, '#cfe9ff', [-0.26, y + 0.25, 0], { p: arm, rz: 0.8 });
            });
          }
          var drops = [];
          for (var d = 0; d < 7; d++) {
            var a = d * 0.9 + 0.4;
            drops.push(K.ball(0.62, '#5ab6f2', [Math.cos(a) * 3.6, Math.sin(a) * 3.1, 0], { o: 0.7, rough: 0.1 }));
          }
          K.dots(120, '#9fd8ff', 0.16, function (i, v, c) {
            var k = frac(c.t * 0.22 + rnd(i)), d = drops[i % drops.length].position;
            v.set(d.x * (1 - k * 0.6) + Math.sin(i) * 0.3, d.y * (1 - k * 0.6) + Math.cos(i * 2) * 0.3, Math.sin(i * 5) * 0.4);
          });
          K.on(function (c) {
            ice.scale.setScalar(0.55 + W.ease(c.f) * 0.6);
            ice.rotation.z = c.t * 0.06;
            drops.forEach(function (s) { s.scale.setScalar(1 - W.ease(c.f) * 0.55); });
          });
          K.label([0, 3.7, 0], 'super-cold droplet|过冷水滴');
          K.label([0, -0.9, 1], 'ice crystal|冰晶');
        }
      },
      drop: {
        n: 'The true shape of a raindrop|雨滴真正的形状', c: 'Raindrops are not tear-shaped. Small ones are round, big ones flatten like a bun, and very big ones burst into smaller drops.|雨滴并不是泪珠形！小雨滴是圆的，大雨滴被空气压扁像小馒头，太大的会裂成几个小滴。', cam: [0, 0, 13], at: [0, 0, 0],
        build: function (K) {
          var a = K.ball(0.55, '#4fb0ee', [-3.4, 0.4, 0], { o: 0.8, own: true, rough: 0.05 });
          var b = K.ball(1.15, '#4fb0ee', [-0.3, 0.3, 0], { o: 0.8, own: true, rough: 0.05 });
          var bits = [];
          for (var i = 0; i < 7; i++) bits.push(K.ball(0.34, '#4fb0ee', [0, 0, 0], { o: 0.8, rough: 0.05 }));
          var c3 = K.ball(1.45, '#4fb0ee', [3.3, 0.3, 0], { o: 0.8, own: true, rough: 0.05 });
          K.on(function (c) {
            var w = Math.sin(c.t * 6) * 0.04;
            a.scale.set(1 + w, 1 - w, 1 + w);
            b.scale.set(1.18 - w, 0.74 + w, 1.18 - w);
            var u = frac(c.t / 4);
            c3.visible = u < 0.55;
            c3.scale.set(1 + u * 0.5, 0.75 - u * 0.7, 1 + u * 0.5);
            bits.forEach(function (s, i) {
              s.visible = u >= 0.55;
              var k = (u - 0.55) / 0.45, an = i * 0.9;
              s.position.set(3.3 + Math.cos(an) * k * 1.9, 0.3 + Math.sin(an) * k * 1.4, 0);
            });
          });
          K.dots(90, '#9aaabc', 0.09, function (i, v, c) {
            v.set((rnd(i) - 0.5) * 10, -3.5 + frac(c.t * 0.8 + rnd(i + 3)) * 7, -1.2);
          });
          K.label([-3.4, -1.4, 0], '1 mm: round|1 毫米：圆球');
          K.label([-0.3, -1.6, 0], '3 mm: bun|3 毫米：扁圆');
          K.label([3.3, -2.1, 0], 'over 5 mm: bursts|超过 5 毫米：裂开');
          K.label([0, 3.4, 0], 'air pushes up from below|空气从下面往上顶');
        }
      }
    },
    facts: [
      'The water you drink today has been round the water cycle countless times since the age of the dinosaurs.|你今天喝的水，从恐龙时代起就在水循环里转了无数圈。',
      'A fluffy cloud can hold hundreds of tonnes of water, spread out as tiny droplets.|一朵蓬松的云可能装着几百吨水，只是散成了很小的水滴。',
      'Malaysia gets roughly 2,500 mm of rain a year, far more than the world average of about 1,000 mm.|马来西亚一年大约下 2500 毫米雨，远高于全球平均的约 1000 毫米。'
    ],
    quiz: [
      ['What do cloud droplets form on?|云滴凝结在什么上面？', ['Dust and salt specks|灰尘和盐粒', 'Bird feathers|鸟毛', 'Nothing at all|什么都不需要'], 0],
      ['What shape is a small raindrop?|小雨滴是什么形状？', ['Round|圆球', 'Tear-shaped|泪珠形', 'Square|方形'], 0],
      ['Why does rising air cool?|上升的空气为什么变冷？', ['It spreads out in lower pressure|气压低，空气膨胀', 'The Sun switches off|太阳关掉了', 'It touches the Moon|碰到月亮'], 0]
    ]
  });

  /* ================= SNOW ================= */
  function crystal(K, parent, kind, color) {
    var g = K.group(null, { p: parent }), o = { p: g, e: 0.3 };
    if (kind === 'needle') {
      for (var i = 0; i < 4; i++) K.cyl(0.09, 0.09, 4 - i * 0.35, color, [(i - 1.5) * 0.14, i * 0.12, (i % 2) * 0.12], Object.assign({ rz: 1.2 + i * 0.05, seg: 6 }, o));
    } else if (kind === 'column') {
      K.cyl(0.8, 0.8, 2.8, color, [0, 0, 0], Object.assign({ seg: 6, rz: 1.25, o: 0.82 }, o));
      K.cyl(0.3, 0.3, 2.9, '#a8d8ff', [0, 0, 0], Object.assign({ seg: 6, rz: 1.25 }, o));
    } else if (kind === 'plate') {
      K.cyl(1.9, 1.9, 0.18, color, [0, 0, 0], Object.assign({ seg: 6, rx: Math.PI / 2, o: 0.85 }, o));
      for (var a = 0; a < 3; a++) K.box(3.5, 0.05, 0.22, '#b5ddff', [0, 0, 0], Object.assign({ rz: a * Math.PI / 3 }, o));
    } else {
      K.cyl(0.42, 0.42, 0.18, color, [0, 0, 0], Object.assign({ seg: 6, rx: Math.PI / 2 }, o));
      for (var j = 0; j < 6; j++) {
        var arm = K.group(null, { p: g });
        arm.rotation.z = j * Math.PI / 3;
        K.box(0.13, 2.3, 0.13, color, [0, 1.15, 0], { p: arm, e: 0.3 });
        [[0.7, 0.85], [1.25, 0.65], [1.75, 0.42]].forEach(function (b) {
          [-1, 1].forEach(function (s) {
            K.box(0.09, b[1], 0.09, color, [s * b[1] * 0.36, b[0] + b[1] * 0.3, 0], { p: arm, rz: -s * 0.95, e: 0.3 });
          });
        });
      }
    }
    return g;
  }
  function habit(t) { return t > -3 ? 'plate' : t > -10 ? (t > -6 ? 'needle' : 'column') : t > -13 ? 'plate' : t > -18 ? 'dendrite' : t > -22 ? 'plate' : 'column'; }
  var HAB = { plate: 'thin plate|薄片状', needle: 'needle|针状', column: 'column|柱状', dendrite: 'six-armed star|星枝状' };
  function habitModel(K, parent, P) {
    var all = {};
    ['plate', 'needle', 'column', 'dendrite'].forEach(function (k) { all[k] = crystal(K, parent, k, '#e9f7ff'); });
    return function () { var h = habit(P.temp); for (var k in all) all[k].visible = k === h; };
  }
  function land(x, z) { return 3.6 * Math.exp(-((x - 6) * (x - 6) / 9 + (z + 2.5) * (z + 2.5) / 7)) + 1.8 * Math.exp(-((x + 7) * (x + 7) / 8 + (z + 3) * (z + 3) / 8)) + 0.1 + Math.sin(x) * Math.cos(z * 1.3) * 0.08; }

  W.topic({
    id: 'snow', cat: 'sky', e: '❄️', n: 'How snow forms|雪是怎样形成的', t: 'Six-sided crystals from the cold|寒冷中长出的六角冰晶',
    sky: 'cold',
    params: [{ k: 'temp', n: 'Cloud temperature °C|云里温度 °C', min: -25, max: -2, step: 1, val: -15 }],
    build: function (K, P) {
      X.ground(K, 24, 11, [0, -0.45, 0], { top: '#8aa06c' });
      var g = K.terrain(24, 11, land, function () { return '#7f9a66'; });
      var snow = K.terrain(24, 11, land, function () { return '#f6fbff'; });
      K.on(function (c) {
        var k = c.s < 4 ? 0 : c.s === 4 ? W.ease(c.f) : c.s === 5 ? 1 - W.ease(c.f) : 1;
        snow.visible = k > 0.02;
        snow.position.y = -0.14 + k * 0.2;
        g.visible = true;
      });
      for (var i = 0; i < 40; i++) {
        var x = -11 + rnd(i) * 22, z = -5 + rnd(i + 30) * 9;
        if (Math.abs(x) < 3 && z > -1) continue;
        K.pine([x, land(x, z) - 0.04, z], 0.7 + rnd(i + 5) * 0.6);
      }
      K.house([0, 0.15, 1.4], { w: 2.2, h: 1.3, d: 1.6, roof: '#a8452c' });
      var cap = K.cone(1.55, 0.75, '#ffffff', [0, 2.35, 1.4], { seg: 4, ry: Math.PI / 4 });
      cap.scale.z = 0.78;
      K.show(cap, 4, 4);
      var man = K.group([2.2, 0.2, 2.6]);
      K.ball(0.45, '#ffffff', [0, 0.4, 0], { p: man }); K.ball(0.32, '#ffffff', [0, 1.02, 0], { p: man });
      K.ball(0.22, '#ffffff', [0, 1.46, 0], { p: man }); K.cone(0.05, 0.22, '#f08a24', [0, 1.46, 0.3], { p: man, rx: Math.PI / 2 });
      [-0.08, 0.08].forEach(function (x) { K.ball(0.03, '#222', [x, 1.53, 0.2], { p: man }); });
      K.show(man, 4, 4);
      var cl = K.cloud([0, 6.6, -0.5], 5.2, 1.1, 2.2, 100, '#d9e2ee', { flat: true, o: 0.6, size: 2.1 });
      K.on(function (c) { K.fade(cl, c.s === 5 ? 0.45 : 1); });
      var melt = [[5.6, 2.6, -1.4], [4, 0.9, 0.4], [3.6, 0.3, 2.6], [4.8, 0.2, 5.4]];
      var stream = K.tube(melt, 0.14, '#3f9fe0');
      K.show(stream, 5, 5);
      K.flow(melt, 18, '#e6f7ff', 0.07, 0.18, { when: function (c) { return c.s === 5; } });
      K.label([4, 1.4, 0.4], 'melt water to the river|雪水流进河里', { s: [5, 5] });
      /* vapour, then crystals, then flakes */
      K.dots(220, '#8cc8ff', 0.15, function (i, v, c) {
        if (c.s > 1) return false;
        var u = frac(c.t * 0.07 + rnd(i));
        v.set((rnd(i + 1) - 0.5) * 12 + Math.sin(c.t + i) * 0.2, 1 + u * 5.6, (rnd(i + 2) - 0.5) * 5);
      });
      K.dots(260, '#ffffff', 0.26, function (i, v, c) {
        if (c.s < 1 || c.s > 3) return false;
        v.set((rnd(i + 4) - 0.5) * 9 + Math.sin(c.t * 0.7 + i) * 0.4, 5.9 + rnd(i + 5) * 1.5 + Math.cos(c.t + i) * 0.15, (rnd(i + 6) - 0.5) * 3.6);
      }, { tex: 'flake' });
      K.dots(700, '#ffffff', 0.2, function (i, v, c) {
        if (c.s < 3 || c.s > 4) return false;
        if (c.s === 3 && i % 3) return false;
        var u = frac(c.t * (0.09 + rnd(i) * 0.05) + rnd(i + 7));
        v.set((rnd(i + 8) - 0.5) * 17 + Math.sin(c.t * 1.2 + i) * 0.45, 6 - u * 5.9, (rnd(i + 9) - 0.5) * 8 + Math.cos(c.t + i) * 0.3);
      }, { tex: 'flake' });
      var big = K.group([-2.9, 4.5, 2.4]);
      var pick = habitModel(K, big, P);
      big.scale.setScalar(0.62);
      K.show(big, 2, 3);
      K.on(function (c) { pick(); big.rotation.y = Math.sin(c.t * 0.5) * 0.5; big.rotation.z = c.t * 0.1; });
      K.label(big, 'one crystal, magnified|放大的一颗冰晶', { s: [2, 3], i: 'Change the temperature slider to see the crystal take a different shape.|拖动温度滑杆，看冰晶换一种形状。' });
      K.label([0, 8, 0], 'snow cloud, below 0 °C|雪云，低于 0 °C', { s: [0, 2] });
    },
    stages: [
      { n: 'Cold, wet air|又冷又湿的空气', c: 'Snow needs two things: water vapour and air well below freezing.|下雪需要两样东西：水汽，和远低于零度的冷空气。', cam: [-3, 6, 23], at: [0, 3.2, 0], r: [['Ground|地面', 'around 0 °C|约 0 °C'], ['Cloud|云里', function (P) { return P.temp + ' °C'; }]] },
      { n: 'Ice seeds|冰的种子', c: 'Vapour turns straight into ice on tiny specks. Water molecules lock together in rings of six.|水汽在微小颗粒上直接结成冰。水分子手拉手，排成六边形的圈。', cam: [0, 7, 15], at: [0, 6, 0], micro: 'lattice', r: [['Seed|冰核', 'dust speck|尘粒'], ['Shape|形状', 'six-sided|六边形']] },
      { n: 'Arms grow|长出六只手臂', c: 'The corners stick out into fresh vapour, so they grow fastest. Temperature decides the shape. Try the slider!|六个角伸进新鲜水汽里，长得最快。温度决定形状，拖拖看滑杆！', cam: [-4, 5, 12], at: [-2.6, 4.8, 1], micro: 'grow', r: [['Temperature|温度', function (P) { return P.temp + ' °C'; }], ['Crystal|冰晶', function (P) { return HAB[habit(P.temp)]; }]] },
      { n: 'Flakes stick together|聚成雪花', c: 'As crystals drift down they hook onto each other. One big snowflake can be dozens of crystals.|冰晶飘落时互相勾在一起，一片大雪花可能由几十颗冰晶组成。', cam: [0, 7, 19], at: [0, 4.4, 0], micro: 'clump', r: [['Falling speed|下落速度', 'about 1 m/s|约每秒 1 米']] },
      { n: 'Snow covers the land|大地变白', c: 'If the air stays cold all the way down, flakes arrive as snow and pile up. Snow traps air, so it keeps the soil warm like a blanket.|如果一路都够冷，落地就是雪并越积越厚。雪里藏着空气，像棉被一样给泥土保暖。', cam: [-4, 5, 18], at: [0, 1.6, 0.5], r: [['10 cm snow|10 厘米雪', 'about 1 cm of water|约等于 1 厘米水']] },
      { n: 'Spring melt|春天融雪', c: 'In warmer weather snow melts and feeds rivers that people and farms rely on.|天气回暖，积雪融化，汇成人和农田需要的河水。', cam: [4, 6, 18], at: [1.5, 1.4, 0.6], r: [['Melting point|融点', '0 °C']] }
    ],
    micro: {
      lattice: {
        n: 'The six-sided ice net|冰的六边形网', c: 'In ice each molecule holds hands with four neighbours, leaving roomy six-sided rings. That is why ice floats and snowflakes have six arms.|冰里每个水分子拉着四个邻居，围出宽松的六边形。所以冰能浮在水上，雪花有六个角。', cam: [0, 0, 12], at: [0, 0, 0],
        build: function (K) {
          var all = K.group(), seen = {};
          function atom(x, y, z) {
            var key = Math.round(x * 10) + ',' + Math.round(y * 10) + ',' + z;
            if (seen[key]) return;
            seen[key] = 1;
            var m = X.molecule(K, all);
            m.position.set(x, y, z);
            m.userData.home = [x, y, z];
          }
          var a = 1.15;
          for (var q = -2; q <= 2; q++) for (var r = -2; r <= 2; r++) {
            if (Math.abs(q + r) > 2) continue;
            var cx = a * 1.73 * (q + r / 2), cy = a * 1.5 * r;
            for (var i = 0; i < 6; i++) {
              var an = Math.PI / 6 + i * Math.PI / 3, bn = an + Math.PI / 3;
              var p = [cx + Math.cos(an) * a, cy + Math.sin(an) * a], n = [cx + Math.cos(bn) * a, cy + Math.sin(bn) * a];
              atom(p[0], p[1], i % 2 ? 0.25 : -0.25);
              K.rod([p[0], p[1], i % 2 ? 0.25 : -0.25], [n[0], n[1], i % 2 ? -0.25 : 0.25], 0.035, '#9fd2ff', { p: all, o: 0.7 });
            }
          }
          all.scale.setScalar(0.72);
          K.on(function (c) {
            all.rotation.y = Math.sin(c.t * 0.35) * 0.45;
            all.children.forEach(function (m, i) {
              var h = m.userData.home;
              if (h) m.position.set(h[0] + Math.sin(c.t * 7 + i) * 0.025, h[1] + Math.cos(c.t * 6 + i) * 0.025, h[2]);
            });
          });
          K.label([0, -4.5, 0], 'water molecules in ice|冰里的水分子');
        }
      },
      grow: {
        n: 'Shape depends on temperature|温度决定形状', c: 'Near −2 °C plates, near −5 °C needles, near −8 °C columns, near −15 °C the famous stars.|约 −2 °C 长薄片，约 −5 °C 长细针，约 −8 °C 长短柱，约 −15 °C 长出漂亮的星枝。', cam: [0, 0, 11], at: [0, 0, 0],
        build: function (K, P) {
          var g = K.group();
          var pick = habitModel(K, g, P);
          K.dots(160, '#8cc8ff', 0.13, function (i, v, c) {
            var k = frac(c.t * 0.15 + rnd(i)), a = rnd(i + 1) * 6.28, r = 2.2 + (1 - k) * 3;
            v.set(Math.cos(a) * r, Math.sin(a) * r, (rnd(i + 2) - 0.5) * 2);
          });
          var label = [['plate', '−2 °C'], ['needle', '−5 °C']];
          K.on(function (c) {
            pick();
            g.scale.setScalar(0.45 + W.ease(Math.min(1, c.f * 1.3)) * 0.7);
            g.rotation.y = Math.sin(c.t * 0.6) * 0.6;
            g.rotation.z = c.t * 0.08;
          });
          K.label([0, -3.6, 0], 'move the temperature slider|拖动温度滑杆');
        }
      },
      clump: {
        n: 'Crystals hooking together|冰晶勾在一起', c: 'Feathery arms tangle easily, especially when the air is near 0 °C and the crystals are slightly sticky.|羽毛般的枝杈很容易缠住，特别是接近 0 °C、冰晶有点黏的时候。', cam: [0, 0, 16], at: [0, 0, 0],
        build: function (K) {
          var list = [];
          var spots = [[0, 0, 0], [2, 1.5, 0.4], [-2.1, 1.1, -0.3], [1.2, -2, 0.2], [-1.6, -1.7, 0.5], [0.2, 2.6, -0.4], [3, -0.5, -0.2]];
          spots.forEach(function (s, i) {
            var holder = K.group();
            var cr = crystal(K, holder, 'dendrite', '#eaf7ff');
            cr.scale.setScalar(0.5);
            cr.rotation.set(rnd(i) - 0.5, rnd(i + 1) - 0.5, rnd(i + 2) * 6);
            list.push({ g: holder, s: s, i: i });
          });
          K.on(function (c) {
            var u = W.ease(frac(c.t / 10) * 1.6);
            list.forEach(function (o) {
              var far = 1 + (1 - u) * 1.8;
              o.g.position.set(o.s[0] * far, o.s[1] * far + (1 - u) * 1.2, o.s[2] * far);
              o.g.rotation.z = (1 - u) * (o.i - 3) * 0.4;
            });
          });
          K.label([0, -4.4, 0], 'one snowflake, many crystals|一片雪花，很多冰晶');
        }
      }
    },
    facts: [
      'Snow looks white because its countless tiny faces scatter all colours of light.|雪看起来是白色的，因为无数小冰面把各种颜色的光都反射开。',
      'It is too warm for snow at sea level in Malaysia, but it falls on very high mountains near the equator.|马来西亚低地太暖，不会下雪；但赤道附近的超高山上会下。',
      'Ski resorts make snow by spraying fine water into cold air.|滑雪场用喷雾机把细水珠喷进冷空气里造雪。'
    ],
    quiz: [
      ['How many arms does a snow star have?|雪花星枝有几只手臂？', ['Six|六只', 'Five|五只', 'Eight|八只'], 0],
      ['What decides a crystal’s shape most?|什么最能决定冰晶形状？', ['Temperature and moisture|温度和湿度', 'The day of the week|星期几', 'Its colour|颜色'], 0],
      ['Snow keeps soil warm because it…|雪能给泥土保暖是因为……', ['traps air|里面藏着空气', 'is on fire|在燃烧', 'is heavy|很重'], 0]
    ]
  });
})();
