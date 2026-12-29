/* Lightning, and the monsoon winds on a globe. */
(function () {
  var T = window.THREE, W = window.W360, X = W.X, rnd = W.rnd, frac = W.frac;

  /* ================= LIGHTNING ================= */
  W.topic({
    id: 'lightning', cat: 'sky', e: '⚡', n: 'Lightning and thunder|闪电与雷声', t: 'A giant spark from a storm cloud|雷雨云放出的巨大电火花',
    sky: 'storm', thumb: { s: 4 },
    params: [{ k: 'km', n: 'How far away (km)|雷离你多远（公里）', min: 0.5, max: 10, step: 0.5, val: 3 }],
    build: function (K, P) {
      X.ground(K, 22, 10, [0, 0, 0], { top: '#5f8f52', soil: '#7d5f43' });
      var tower = [[5.6, -1.5]];
      var house = K.house([-4.2, 0, 0.8], { w: 2.6, h: 1.5, d: 1.9 });
      K.tree([3.2, 0, 1.6], 1.9);
      for (var i = 0; i < 14; i++) K.tree([-10 + rnd(i) * 20, 0, -4.6 + rnd(i + 3) * 1.6], 0.8 + rnd(i + 5) * 0.5);
      K.rod([5.6, 0, -1.5], [5.6, 3.6, -1.5], 0.09, '#8b97a5', { metal: 0.6 });
      K.box(0.5, 0.7, 0.12, '#e3e8ee', [5.6, 3.4, -1.38]);
      /* lightning rod on the house with a wire into the earth */
      K.rod([-4.2, 2.4, 0.8], [-4.2, 3.3, 0.8], 0.03, '#d9b23a', { metal: 0.8 });
      var down = [[-4.2, 3.0, 0.8], [-2.85, 1.65, 1.82], [-2.8, 0.1, 1.85], [-2.8, -0.55, 2.2], [-2.8, -0.55, 4.9]];
      K.tube(down, 0.035, '#c9803a', { sharp: true, metal: 0.6 });
      K.flow(down, 14, '#ffee66', 0.09, 0.9, { sharp: true, when: function (c) { return c.s === 6; } });
      K.box(0.5, 0.06, 0.5, '#c9803a', [-2.8, -0.55, 5.02], { metal: 0.6 });
      var man = K.person([-4.2, 0.1, 0.9], '#f0b429', 0.75);
      K.show(man, 6, 6);
      K.label([-4.2, 3.7, 0.8], 'lightning rod|避雷针', { s: [6, 6] });
      K.label([-2.8, -0.4, 5.2], 'wire to the ground|接地线', { s: [6, 6] });
      K.label([-4.2, 1.2, 2.4], 'safe inside|屋里最安全', { s: [6, 6] });
      K.label([3.2, 3.4, 1.6], 'never shelter under a tree|别躲在树下', { s: [6, 6] });

      /* the thundercloud: flat base, tall tower, anvil top */
      var base = K.cloud([0, 5.6, -0.4], 5, 0.9, 2.2, 90, '#5d6880', { flat: true, o: 0.82, size: 2.1 });
      var mid = K.cloud([0.3, 7.4, -0.5], 2.9, 1.7, 1.8, 66, '#8d99ae', { o: 0.74, size: 1.9, seed: 5 });
      var top = K.cloud([0.9, 9.5, -0.5], 4.4, 0.65, 1.9, 56, '#c3ccda', { o: 0.72, size: 1.8, seed: 11 });
      K.on(function (c) {
        var g = c.s === 0 ? W.ease(c.f * 1.3) : 1;
        base.scale.setScalar(0.55 + g * 0.45);
        mid.visible = g > 0.3; top.visible = g > 0.75;
        K.fade(mid, W.clamp((g - 0.3) * 3)); K.fade(top, W.clamp((g - 0.75) * 4));
        K.dim = c.s === 0 ? 0.25 : 0.55;
      });
      [-1.4, 0.2, 1.8].forEach(function (x, j) {
        var a = K.arrow([x, 3.6, 0.5], [x, 7.2 + j % 2, 0.5], '#ff8a3d', 0.09);
        K.on(function (c) { a.visible = c.s === 0 || (!!K.xrayOn && c.s < 4); a.position.y = frac(c.t * 0.3 + j * 0.3) * 0.7; });
      });
      K.label([3.4, 7.2, 0.6], 'fast rising air|猛烈上升气流', { s: [0, 0] });
      K.label([1, 10.5, 0], 'anvil top, about 12 km|砧状云顶，约 12 公里', { s: [0, 1] });
      /* ice and graupel moving */
      K.dots(160, '#e8fbff', 0.2, function (i, v, c) {
        if (c.s !== 1) return false;
        var u = frac(c.t * 0.2 + rnd(i));
        v.set((rnd(i + 1) - 0.5) * 6 + Math.sin(c.t * 3 + i) * 0.2, 5.6 + u * 4, (rnd(i + 2) - 0.5) * 2.6);
      }, { tex: 'flake' });
      K.dots(110, '#d8c9a8', 0.24, function (i, v, c) {
        if (c.s !== 1) return false;
        var u = frac(c.t * 0.16 + rnd(i + 40));
        v.set((rnd(i + 41) - 0.5) * 6, 8.6 - u * 3.4, (rnd(i + 42) - 0.5) * 2.6);
      });
      /* charges */
      function sign(plus, n, cx, cy, cz, rx, ry, rz, from, to) {
        var col = plus ? '#ff5a4a' : '#3f8cff';
        var grp = K.group();
        for (var i = 0; i < n; i++) {
          var g = K.group([cx + (rnd(i + cy * 7) - 0.5) * rx, cy + (rnd(i + 2 + cy) - 0.5) * ry, cz + (rnd(i + 4 + cx) - 0.5) * rz], { p: grp });
          K.box(0.36, 0.1, 0.1, col, [0, 0, 0], { p: g, e: 0.9, cast: false });
          if (plus) K.box(0.1, 0.36, 0.1, col, [0, 0, 0], { p: g, e: 0.9, cast: false });
        }
        K.on(function (c) {
          grp.visible = c.s >= from && c.s <= to;
          grp.children.forEach(function (g, i) { g.scale.setScalar(c.s === from ? W.ease(c.f * 2 - i / n) : 1); });
        });
      }
      sign(true, 22, 0.9, 9.3, 1.2, 6, 1, 1.4, 2, 3);
      sign(false, 30, 0, 5.3, 1.9, 7.5, 0.8, 1.4, 2, 3);
      sign(true, 24, 0, 0.18, 2.6, 9, 0.1, 3, 2, 3);
      K.label([4.4, 9.4, 1.4], '+ positive on top|顶部带正电', { s: [2, 3] });
      K.label([4.4, 5.2, 2], '− negative below|底部带负电', { s: [2, 3] });
      K.label([3.6, 0.4, 3.6], '+ ground underneath|地面感应出正电', { s: [2, 3] });
      /* leader, return stroke */
      var leader = K.bolt([-0.6, 5.1, 0.8], [-4.2, 3.35, 0.8], '#c9a8ff');
      var streamer = K.bolt([-4.2, 3.3, 0.8], [-3.7, 3.9, 0.8], '#c9a8ff');
      var main = K.bolt([-0.6, 5.1, 0.8], [-4.2, 3.33, 0.8]);
      var far = K.bolt([1.6, 5.1, -1], [5.6, 3.6, -1.5]);
      var flash = new T.PointLight('#cfe0ff', 0, 40);
      flash.position.set(-2, 4.5, 2);
      K.root.add(flash);
      var lastStep = -1, lastStrike = -1;
      K.on(function (c) {
        leader.visible = c.s === 3; streamer.visible = c.s === 3 && c.f > 0.65;
        if (c.s === 3) {
          var step = Math.min(10, Math.floor(c.f * 13));
          if (step !== lastStep) { lastStep = step; leader.strike(Math.max(1, step) / 10); }
        }
        var on = false;
        if (c.s === 4 || c.s === 5 || c.s === 6) {
          var period = c.s === 4 ? 1.7 : 3.4, n = Math.floor(c.t / period), u = c.t / period - n;
          on = u * period < 0.55 || (u * period > 0.68 && u * period < 0.95);
          if (on && n !== lastStrike) { lastStrike = n; main.strike(); far.strike(); if (K.flash < 0.2) K.flash = 1; }
        }
        main.visible = on; far.visible = on && c.s === 4;
        flash.intensity = on ? 1.6 : 0;
      });
      K.label([-0.2, 5.6, 1], 'stepped leader|梯级先导', { s: [3, 3], i: 'A faint channel of broken-apart air feels its way down in short jumps of about 50 metres.|一条很暗的通道，把空气“打通”，每次约 50 米，一步步往下探。' });
      K.label([-5.4, 3.6, 1], 'streamer reaches up|迎面先导向上', { s: [3, 3] });
      /* thunder rings */
      for (var r = 0; r < 4; r++) (function (r) {
        var ring = K.torus(1, 0.035, '#bfe0ff', [-2.4, 4.3, 0.8], { own: true, o: 0.7, e: 0.8, cast: false });
        K.on(function (c) {
          var u = frac(c.t * 0.42 + r / 4);
          ring.visible = c.s === 5;
          ring.scale.setScalar(0.4 + u * 7);
          ring.material.opacity = 0.75 * (1 - u);
        });
      })(r);
      var ear = K.person([7.6, 0, 2.2], '#e8694a', 0.85);
      K.show(ear, 5, 5);
      K.label([7.6, 1.6, 2.2], 'you|你', { s: [5, 5] });
    },
    stages: [
      { n: 'A tall storm cloud|高耸的雷雨云', c: 'Hot, wet air shoots upward and builds a towering cumulonimbus cloud, taller than Mount Kinabalu.|又热又湿的空气猛烈上升，堆成高耸的积雨云，比神山还高很多。', cam: [2, 7, 25], at: [0, 5.2, 0], r: [['Cloud height|云高', '10–16 km'], ['Up-draught|上升气流', 'up to 30 m/s|可达每秒 30 米']] },
      { n: 'Ice bumps ice|冰和冰相撞', c: 'Inside, light ice crystals rush up while soft hail (graupel) falls. Billions of bumps move electric charge from one to the other.|云里，轻的冰晶往上冲，软冰雹（霰）往下掉。无数次碰撞，把电荷从一个转到另一个。', cam: [1, 8, 17], at: [0.3, 7.2, 0], micro: 'collide', r: [['Ice temperature|冰区温度', '−10 to −25 °C']] },
      { n: 'Charges separate|正负电分开', c: 'Positive charge gathers at the top, negative at the bottom. The ground below becomes positive. The voltage grows enormous.|正电聚在云顶，负电聚在云底，下方地面感应出正电。电压变得极大。', cam: [1, 7, 25], at: [0.4, 4.8, 0], r: [['Voltage|电压', '100 million volts or more|上亿伏'], ['Air|空气', 'still blocks it|还在挡着']] },
      { n: 'A path feels its way|先导往下探', c: 'Air gives way in jumps. A dim "leader" zig-zags down, and a streamer reaches up from a tall point to meet it.|空气一段段被击穿。暗弱的“先导”曲折向下，高处尖端也向上伸出“迎面先导”。', cam: [-3, 4.6, 13], at: [-2.4, 3.8, 0.8], d: 8, r: [['Each step|每一步', 'about 50 m|约 50 米']] },
      { n: 'FLASH!|电闪！', c: 'When the two meet, a huge current surges through the channel. That brilliant return stroke is what you see.|两端一接通，巨大的电流沿通道冲过。你看到的强光，就是这“回击”。', cam: [-1, 5, 21], at: [-0.8, 4.2, 0], micro: 'plasma', r: [['Current|电流', 'about 30,000 A|约 3 万安培'], ['Channel heat|通道温度', 'about 30,000 °C|约 3 万 °C']] },
      { n: 'BOOM!|雷鸣', c: 'The super-hot air explodes outward, making thunder. Light reaches you at once; sound needs about 3 seconds for each kilometre.|通道里的空气瞬间高热膨胀，就成了雷声。光几乎马上到，声音每公里要约 3 秒。', cam: [1, 6, 23], at: [0.5, 3.6, 0], r: [['Distance|距离', function (P) { return P.km + ' km'; }], ['Thunder arrives after|几秒后听到雷', function (P) { return Math.round(P.km * 1000 / 343) + ' s|' + Math.round(P.km * 1000 / 343) + ' 秒'; }]] },
      { n: 'Stay safe|注意安全', c: 'When thunder roars, go indoors. Stay away from trees, open fields, pools and taps. A lightning rod guides a strike safely into the earth.|一打雷就进屋。远离大树、空地、水池和水龙头。避雷针能把雷电安全引入地下。', cam: [-5, 4.6, 14], at: [-2, 1.8, 1.4], r: [['Wait after last thunder|最后一声雷后再等', '30 minutes|30 分钟']] }
    ],
    micro: {
      collide: {
        n: 'Charge jumps in a collision|一撞之间，电荷搬家', c: 'When a small ice crystal hits a lump of graupel, the crystal usually leaves with positive charge and the graupel keeps negative charge. Scientists are still studying exactly why.|小冰晶撞上霰粒，冰晶通常带着正电离开，霰粒留下负电。确切原因科学家还在研究。', cam: [0, 0, 13], at: [0, 0, 0],
        build: function (K) {
          var gr = K.group();
          K.ball(1.25, '#cdc3ae', [0, 0, 0], { p: gr, rough: 1 });
          for (var i = 0; i < 26; i++) K.ball(0.3, '#d8d0be', [Math.cos(i * 2.4) * Math.sin(i * 0.7) * 1.2, Math.cos(i * 0.7) * 1.2, Math.sin(i * 2.4) * Math.sin(i * 0.7) * 1.2], { p: gr, rough: 1 });
          var ice = K.group();
          K.cyl(0.62, 0.62, 0.16, '#dff4ff', [0, 0, 0], { p: ice, seg: 6, rx: Math.PI / 2, e: 0.3 });
          function mark(plus) {
            var g = K.group();
            K.ball(0.24, plus ? '#ff5a4a' : '#3f8cff', [0, 0, 0], { p: g, e: 0.7 });
            K.box(0.28, 0.06, 0.06, '#fff', [0, 0, 0.23], { p: g });
            if (plus) K.box(0.06, 0.28, 0.06, '#fff', [0, 0, 0.23], { p: g });
            return g;
          }
          var p = mark(true), n = mark(false);
          var spark = K.ball(0.3, '#fff3a0', [1.3, 0.4, 0.6], { e: 1, o: 0.8, own: true });
          K.on(function (c) {
            var u = frac(c.t / 5), hit = u > 0.45;
            gr.position.set(-0.6, -u * 1.6 + 0.6, 0);
            var k = hit ? (u - 0.45) / 0.55 : u / 0.45;
            ice.position.set(hit ? 0.9 + k * 2.6 : 4.2 - k * 3.3, hit ? 0.3 + k * 3.2 : -2.4 + k * 2.7, 0.3);
            ice.rotation.z = c.t * 2;
            p.position.copy(ice.position).z += 0.5;
            n.position.set(gr.position.x + 0.2, gr.position.y, 1.6);
            p.visible = n.visible = hit;
            spark.visible = u > 0.43 && u < 0.54;
          });
          K.label([-3.4, -1.6, 0], 'graupel (soft hail), falls|霰粒，往下掉');
          K.label([2.8, 3.4, 0], 'ice crystal, carried up|冰晶，被托上去');
        }
      },
      plasma: {
        n: 'Air torn into glowing plasma|空气变成发光的等离子体', c: 'The current rips electrons off nitrogen and oxygen molecules. For a split second the air becomes plasma, which conducts electricity and glows.|电流把氮、氧分子里的电子扯下来。空气瞬间变成能导电、会发光的等离子体。', cam: [0, 0, 13], at: [0, 0, 0],
        build: function (K) {
          var mols = [];
          for (var i = 0; i < 24; i++) {
            var oxy = i % 5 === 0, col = oxy ? '#e0453c' : '#5a7bd6';
            var a = K.ball(0.3, col, [0, 0, 0]), b = K.ball(0.3, col, [0, 0, 0]);
            mols.push({ a: a, b: b, x: (rnd(i) - 0.5) * 5, y: -4 + (i / 24) * 8, z: (rnd(i + 3) - 0.5) * 2 });
          }
          var core = K.cyl(0.9, 0.9, 9, '#e9f1ff', [0, 0, 0], { o: 0.28, e: 1, own: true });
          var hot = false;
          K.on(function (c) {
            var u = frac(c.t / 4); hot = u > 0.4;
            core.visible = hot;
            core.scale.x = core.scale.z = 1 + Math.sin(c.t * 30) * 0.1;
            mols.forEach(function (m, i) {
              var k = hot ? W.ease((u - 0.4) * 4) : 0, j = Math.sin(c.t * (hot ? 24 : 6) + i) * (hot ? 0.14 : 0.04);
              m.a.position.set(m.x - 0.26 - k * 0.7 + j, m.y, m.z);
              m.b.position.set(m.x + 0.26 + k * 0.7 - j, m.y + j, m.z);
            });
          });
          K.dots(220, '#ffe766', 0.2, function (i, v, c) {
            if (!hot) return false;
            v.set((rnd(i) - 0.5) * 3, 4.5 - frac(c.t * 1.8 + rnd(i + 2)) * 9, (rnd(i + 4) - 0.5) * 2);
          });
          K.label([3.6, 2.6, 0], 'blue = nitrogen, red = oxygen|蓝＝氮，红＝氧');
          K.label([-3.6, -2.6, 0], 'yellow = free electrons|黄＝自由电子');
        }
      }
    },
    safe: 'Lightning can kill. Children: when you hear thunder, tell an adult and go indoors.|雷击能致命。小朋友听到雷声，要告诉大人，马上进屋。',
    facts: [
      'Malaysia has some of the most lightning in the world, because hot, wet afternoons build many storm clouds.|马来西亚是世界上雷电最多的地区之一，因为湿热的午后常堆出雷雨云。',
      'Lightning can strike the same place many times. Tall towers are hit again and again.|闪电可以多次击中同一个地方，高塔常常一再被击中。',
      'A car with a metal roof protects the people inside because the current runs around the outside.|有金属车顶的汽车能保护车里的人，因为电流沿外壳流走。'
    ],
    quiz: [
      ['You see a flash and hear thunder 9 seconds later. How far is it?|看到闪电 9 秒后听到雷声，大约多远？', ['About 3 km|约 3 公里', 'About 9 km|约 9 公里', 'About 90 km|约 90 公里'], 0],
      ['Where should you go in a storm?|打雷时应该去哪里？', ['Inside a building|屋里', 'Under a tall tree|大树下', 'Into the swimming pool|游泳池里'], 0],
      ['What makes thunder?|雷声从哪里来？', ['Air heating and expanding very fast|空气急速受热膨胀', 'Clouds crashing like drums|云像鼓一样相撞', 'Rain hitting the ground|雨打在地上'], 0]
    ]
  });

  /* ================= MONSOON ================= */
  var R = 5, LON0 = 100, D = Math.PI / 180;
  function ll(lat, lon, r) {
    r = r || R;
    var a = (lon - LON0) * D, b = lat * D;
    return [r * Math.cos(b) * Math.sin(a), r * Math.sin(b), r * Math.cos(b) * Math.cos(a)];
  }
  var earthCanvas = null;
  function earthTexture() {
    if (!earthCanvas) {
      var c = document.createElement('canvas'); c.width = 1024; c.height = 512;
      var g = c.getContext('2d');
      var sea = g.createLinearGradient(0, 0, 0, 512);
      sea.addColorStop(0, '#5b9fd0'); sea.addColorStop(0.5, '#2f7fc4'); sea.addColorStop(1, '#5b9fd0');
      g.fillStyle = sea; g.fillRect(0, 0, 1024, 512);
      (window.LAND || []).forEach(function (ring) {
        g.beginPath();
        ring.forEach(function (p, i) { var x = (p[0] + 180) / 360 * 1024, y = (90 - p[1]) / 180 * 512; i ? g.lineTo(x, y) : g.moveTo(x, y); });
        g.closePath();
        g.fillStyle = '#7cb95b'; g.fill();
        g.lineWidth = 1.5; g.strokeStyle = '#4c8a3d'; g.stroke();
      });
      /* deserts and ice */
      function blob(lat, lon, rx, ry, col) {
        g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = col;
        g.beginPath(); g.ellipse((lon + 180) / 360 * 1024, (90 - lat) / 180 * 512, rx, ry, 0, 0, 7); g.fill(); g.restore();
      }
      [[23, 12, 75, 24], [24, 47, 30, 22], [42, 100, 45, 14], [-24, 133, 45, 28]].forEach(function (b) {
        g.save(); g.globalAlpha = 0.75; g.beginPath(); g.ellipse((b[1] + 180) / 360 * 1024, (90 - b[0]) / 180 * 512, b[2], b[3], 0, 0, 7); g.fillStyle = '#d9c07c'; g.fill(); g.restore();
      });
      g.fillStyle = '#f4f8fb'; g.fillRect(0, 0, 1024, 22); g.fillRect(0, 478, 1024, 34);
      earthCanvas = c;
    }
    var tx = new T.CanvasTexture(earthCanvas);
    return tx;
  }
  W.topic({
    id: 'wind', cat: 'sky', e: '🌬️', n: 'Wind and the monsoon|风与季风', t: 'How air travels round the Earth|空气怎样环游地球',
    sky: 'space', thumb: { s: 4, k: 0.9 },
    params: [{ k: 'month', n: 'Month|月份', min: 1, max: 12, step: 1, val: 7 }],
    build: function (K, P) {
      var globe = new T.Mesh(new T.SphereGeometry(R, 64, 48), new T.MeshStandardMaterial({ map: earthTexture(), roughness: 0.85 }));
      globe.rotation.y = (-90 - LON0) * D;
      globe.userData.shell = true; K.shells.push(globe);
      K.root.add(globe);
      var air = new T.Mesh(new T.SphereGeometry(R * 1.05, 48, 32), new T.MeshBasicMaterial({ color: '#9fd4ff', transparent: true, opacity: 0.12, side: T.BackSide, depthWrite: false }));
      K.root.add(air);
      function ring(lat, color, r) {
        var rr = Math.cos(lat * D) * R * (r || 1.006);
        return K.torus(rr, 0.018, color, [0, Math.sin(lat * D) * R * 1.006, 0], { rx: Math.PI / 2, e: 0.7, cast: false });
      }
      ring(0, '#ffd23c');
      K.label(ll(0, 62, R * 1.04), 'Equator|赤道', { s: [0, 3] });
      /* the Sun moves north and south with the month */
      var sun = K.sun([0, 0, 11], 0.55);
      var spot = K.torus(0.55, 0.06, '#ff8a00', [0, 0, 0], { e: 1, cast: false });
      var decl = function () { return 23.4 * Math.sin((P.month - 3.7) / 12 * Math.PI * 2); };
      K.on(function (c) {
        var d = decl(), p = ll(d, 45, 9.2), q = ll(d, 100, R * 1.012);
        sun.position.set(p[0], p[1], p[2]);
        spot.position.set(q[0], q[1], q[2]);
        spot.lookAt(q[0] * 2, q[1] * 2, q[2] * 2);
        sun.visible = c.s <= 1; spot.visible = c.s <= 1;
        spot.scale.setScalar(1 + Math.sin(c.t * 3) * 0.12);
      });
      K.label(sun, 'midday Sun overhead here|正午太阳直射带', { s: [0, 0] });
      /* warm and cold bands */
      [[0, '#ff6a3a'], [15, '#ff9a3a'], [-15, '#ff9a3a'], [40, '#ffd25a'], [-40, '#ffd25a'], [68, '#7fc4ff'], [-68, '#7fc4ff']].forEach(function (b) {
        K.show(ring(b[0], b[1], 1.012), 0, 0);
      });
      K.label(ll(2, 118, R * 1.08), 'hot|热', { s: [0, 0] });
      K.label(ll(66, 100, R * 1.08), 'cold|冷', { s: [0, 0] });
      /* circulation cells seen from the side */
      var cells = K.group();
      cells.rotation.y = 72 * D;
      function cell(lat0, lat1, color) {
        var pts = [];
        for (var i = 0; i <= 8; i++) pts.push(at(lat0 + (lat1 - lat0) * i / 8, R * 1.07));
        for (var j = 8; j >= 0; j--) pts.push(at(lat0 + (lat1 - lat0) * j / 8, R * 1.3));
        pts.push(pts[0]);
        K.tube(pts, 0.035, color, { p: cells, e: 0.6, cast: false });
        K.flow(pts, 14, color, 0.11, 0.14, { p: cells });
      }
      function at(lat, r) { return [0, Math.sin(lat * D) * r, Math.cos(lat * D) * r]; }
      [[0, 30, '#ff8a3a'], [0, -30, '#ff8a3a'], [60, 30, '#63c5ff'], [-60, -30, '#63c5ff'], [60, 85, '#c39bff'], [-60, -85, '#c39bff']].forEach(function (x) { cell(x[0], x[1], x[2]); });
      K.show(cells, 1, 1);
      K.label(ll(2, 172, R * 1.36), 'warm air rises|热空气上升', { s: [1, 1] });
      K.label(ll(33, 172, R * 1.36), 'cool air sinks|冷空气下沉', { s: [1, 1] });
      /* wind streams */
      function stream(path, color, n, speed, stages, group) {
        var pts = path.map(function (p) { return ll(p[0], p[1], R * 1.035); });
        var g = group || K.group();
        K.tube(pts, 0.022, color, { p: g, o: 0.45, e: 0.6, cast: false });
        K.flow(pts, n, color, 0.085, speed, { p: g });
        var cv = K.curve(pts), a = cv.getPointAt(0.93), b = cv.getPointAt(1);
        var cone = K.cone(0.17, 0.42, color, [b.x, b.y, b.z], { p: g, e: 0.7, seg: 12 });
        cone.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize());
        return g;
      }
      var global = K.group();
      [40, 100, 160, 220, 280, 340].forEach(function (l) {
        stream([[28, l + 30], [20, l + 18], [12, l + 6], [6, l - 6]], '#ffffff', 7, 0.18, null, global);
        stream([[-28, l + 30], [-20, l + 18], [-12, l + 6], [-6, l - 6]], '#ffffff', 7, 0.18, null, global);
        stream([[36, l - 20], [42, l - 4], [50, l + 14], [56, l + 30]], '#ffd23c', 7, 0.2, null, global);
        stream([[-36, l - 20], [-42, l - 4], [-50, l + 14], [-56, l + 30]], '#ffd23c', 7, 0.2, null, global);
      });
      K.show(global, 2, 2);
      K.label(ll(17, 130, R * 1.08), 'trade winds|信风', { s: [2, 2] });
      K.label(ll(50, 105, R * 1.08), 'westerlies|西风带', { s: [2, 2] });
      K.on(function (c) { cells.visible = c.s === 1; });
      var sw = K.group();
      stream([[-26, 62], [-16, 52], [-4, 46], [5, 54], [10, 68], [14, 78], [19, 90], [24, 96]], '#3ee0c8', 24, 0.11, null, sw);
      stream([[-20, 100], [-9, 92], [0, 93], [6, 99], [11, 108], [20, 116], [28, 124]], '#3ee0c8', 20, 0.12, null, sw);
      var ne = K.group();
      stream([[52, 98], [38, 112], [26, 122], [17, 115], [8, 106], [3, 102], [-5, 108]], '#ffb347', 24, 0.11, null, ne);
      stream([[40, 140], [28, 135], [18, 127], [10, 118], [3, 110], [-6, 122]], '#ffb347', 18, 0.12, null, ne);
      K.on(function (c) {
        var summer = P.month >= 5 && P.month <= 9, winter = P.month >= 11 || P.month <= 3;
        sw.visible = c.s === 4 || (c.s === 6 && summer);
        ne.visible = c.s === 5 || (c.s === 6 && winter);
      });
      K.label(ll(2, 68, R * 1.1), 'Southwest monsoon|西南季风', { s: [4, 4] });
      K.label(ll(31, 118, R * 1.1), 'Northeast monsoon|东北季风', { s: [5, 5] });
      K.label(ll(4, 102, R * 1.05), 'Malaysia|马来西亚', { s: [3, 6] });
      K.label(ll(22, 79, R * 1.05), 'India|印度', { s: [4, 4] });
      K.label(ll(36, 105, R * 1.05), 'China|中国', { s: [5, 5] });
      K.label(ll(-25, 134, R * 1.05), 'Australia|澳大利亚', { s: [4, 4] });
      /* highs and lows */
      function mark(lat, lon, high) {
        var p = ll(lat, lon, R * 1.09);
        var g = K.group(p);
        K.ball(0.34, high ? '#2f6fd0' : '#d6453d', [0, 0, 0], { p: g, e: 0.5 });
        K.label(p, high ? 'H high pressure|高压' : 'L low pressure|低压', { s: [3, 3] });
        return g;
      }
      var hl = K.group();
      var hi = mark(46, 100, true), lo = mark(4, 122, false);
      hl.add(hi, lo);
      stream([[44, 101], [32, 107], [22, 108], [12, 114], [6, 120]], '#ffffff', 14, 0.2, null, hl);
      K.show(hl, 3, 3);
      /* rain clouds where the monsoon meets land */
      function rainAt(lat, lon, stages) {
        var p = ll(lat, lon, R * 1.09);
        var g = K.cloud(p, 0.55, 0.3, 0.55, 14, '#dfe8f4', { size: 0.6, o: 0.85 });
        K.on(function (c) { var summer = P.month >= 5 && P.month <= 9, winter = P.month >= 11 || P.month <= 3; g.visible = c.s === stages[0] || (c.s === 6 && (stages[0] === 4 ? summer : winter)); });
      }
      rainAt(12, 75, [4]); rainAt(22, 90, [4]); rainAt(15, 99, [4]);
      rainAt(5, 104, [5]); rainAt(2, 111, [5]);
    },
    stages: [
      { n: 'The Sun heats unevenly|太阳晒得不均匀', c: 'The equator gets sunshine almost straight on, the poles only at a slant. Move the month slider to see the Sun shift north and south.|赤道几乎被太阳直射，两极只能斜着晒。拖动月份滑杆，看直射点南北移动。', cam: [9, 4, 17], at: [0, 0, 0], r: [['Sun overhead at|太阳直射', function (P) { var d = Math.round(23.4 * Math.sin((P.month - 3.7) / 12 * Math.PI * 2)); return Math.abs(d) + '° ' + (d >= 0 ? 'N|北纬' : 'S|南纬'); }]] },
      { n: 'Air goes round in loops|空气绕圈圈', c: 'Hot air rises at the equator, spreads out high up, cools and sinks. These giant loops carry heat towards the poles.|热空气在赤道上升，在高空散开，变冷后下沉。这些大圈把热量搬向两极。', cam: [3, 2, 19], at: [0, 0, 0], micro: 'air', r: [['Big loops|大环流', '3 in each half|南北半球各 3 个']] },
      { n: 'Spinning Earth bends wind|地球自转让风拐弯', c: 'Because the Earth turns, moving air curves: to the right in the north, to the left in the south. That makes trade winds and westerlies.|地球在转，流动的空气会偏转：北半球向右偏，南半球向左偏，于是有了信风和西风带。', cam: [0, 3.5, 17], at: [0, 0, 0], r: [['Earth spins once|地球自转一圈', '24 hours|24 小时']] },
      { n: 'High pushes to low|高压流向低压', c: 'Wind is air moving from where it is crowded (high pressure) to where it is thinner (low pressure). A bigger difference means a stronger wind.|风，就是空气从“挤”的地方（高压）流向“松”的地方（低压）。气压差越大，风越强。', cam: [1, 6, 14.5], at: [0, 1.5, 0], micro: 'air', r: [['Pressure at sea|海平面气压', 'about 1013 hPa|约 1013 百帕']] },
      { n: 'Southwest monsoon|西南季风', c: 'From about May to September, hot Asian land pulls in ocean air from the southwest. It brings India its big rains; Malaysia is often drier and sometimes hazy.|约 5 至 9 月，炎热的亚洲大陆把海洋空气从西南方吸过来，给印度带来大雨；马来西亚常较干燥，有时出现烟霾。', cam: [-4, 3, 14.5], at: [-0.6, 0.6, 0], r: [['Months|月份', 'May – Sep|5 – 9 月']] },
      { n: 'Northeast monsoon|东北季风', c: 'From about November to March, cold Asian air flows out over the South China Sea, soaks up water and pours it on the east coast of Peninsular Malaysia, Sarawak and Sabah.|约 11 月至 3 月，亚洲大陆的冷空气吹过南海，吸饱水汽，在马来半岛东海岸、砂拉越和沙巴降下大雨。', cam: [3, 3.5, 14.5], at: [0.4, 1, 0], r: [['Months|月份', 'Nov – Mar|11 – 3 月']] },
      { n: 'Pick a month|选个月份看看', c: 'Drag the month slider. The winds over Asia swap direction twice a year. That is what "monsoon" means: a season of wind.|拖动月份滑杆：亚洲的风一年换两次方向。“季风”就是随季节转向的风。', cam: [1, 4, 16], at: [0, 0.5, 0], d: 14, r: [['Season now|现在的季节', function (P) { return P.month >= 5 && P.month <= 9 ? 'Southwest monsoon|西南季风' : P.month >= 11 || P.month <= 3 ? 'Northeast monsoon|东北季风' : 'in-between, afternoon storms|季风过渡期，午后雷雨'; }]] }
    ],
    micro: {
      air: {
        n: 'Air molecules on the move|空气分子在移动', c: 'Air is mostly nitrogen and oxygen molecules bouncing around. Where more are packed together, they spill towards the emptier side. That flow is wind.|空气主要是蹦来蹦去的氮和氧分子。挤的那边会往空的那边涌，这股流动就是风。', cam: [0, 2, 17.5], at: [0, 0, 0],
        build: function (K) {
          K.box(5, 4, 2.6, '#9fc8f0', [-4, 0, 0], { o: 0.14 });
          K.box(5, 4, 2.6, '#ffd2b0', [4, 0, 0], { o: 0.14 });
              var bounce = function (v, c, i, k) { var u = frac(v + c.t * k); return Math.abs(u * 2 - 1); };
          K.swarm(90, 0.16, '#3f7fd8', function (i, d, c) { d.position.set(-6.3 + bounce(rnd(i), c, i, 0.25 + rnd(i + 1) * 0.3) * 4.6, -1.8 + bounce(rnd(i + 2), c, i, 0.2 + rnd(i + 3) * 0.3) * 3.6, (rnd(i + 4) - 0.5) * 2.2); });
          K.swarm(30, 0.16, '#3f7fd8', function (i, d, c) { d.position.set(1.7 + bounce(rnd(i + 7), c, i, 0.25 + rnd(i + 8) * 0.3) * 4.6, -1.8 + bounce(rnd(i + 9), c, i, 0.2 + rnd(i + 10) * 0.3) * 3.6, (rnd(i + 11) - 0.5) * 2.2); });
          K.swarm(30, 0.16, '#e0453c', function (i, d, c) {
            var u = frac(c.t * 0.22 + rnd(i));
            d.position.set(-2.6 + u * 5.2, (rnd(i + 3) - 0.5) * 2 + Math.sin(c.t * 3 + i) * 0.2, (rnd(i + 5) - 0.5) * 1.6);
          });
          K.arrow([-1.6, 2.5, 0], [1.6, 2.5, 0], '#ff8a00', 0.12);
          K.label([-4, 2.6, 0], 'crowded: HIGH|挤：高压');
          K.label([4, 2.6, 0], 'roomy: LOW|松：低压');
          K.label([0, 3.3, 0], 'wind|风');
        }
      }
    },
    facts: [
      'The word "monsoon" comes from an Arabic word for season.|“季风”的英文 monsoon 来自阿拉伯语的“季节”。',
      'Sailors used the monsoon to travel between China, the Malay world, India and Arabia for centuries. Melaka grew rich as a place to wait for the wind to turn.|几百年来，水手靠季风往来中国、马来世界、印度和阿拉伯。马六甲就是等风转向的港口，因此兴旺。',
      'Jet streams are very fast winds high up. Planes flying east use them to save time.|高空急流是很快的风，向东飞的飞机常借它省时间。'
    ],
    quiz: [
      ['Wind blows from…|风是从哪里吹向哪里？', ['High pressure to low|高压吹向低压', 'Low pressure to high|低压吹向高压', 'The Moon|月亮'], 0],
      ['When is Malaysia’s east coast wettest?|马来西亚东海岸什么时候雨最多？', ['Northeast monsoon|东北季风时', 'Southwest monsoon|西南季风时', 'It never rains|从不下雨'], 0],
      ['Why does wind curve on Earth?|风为什么拐弯？', ['The Earth spins|地球在自转', 'Trees push it|树在推它', 'The sea is salty|海水是咸的'], 0]
    ]
  });
})();
