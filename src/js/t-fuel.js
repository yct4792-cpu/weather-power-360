/* Power from fuel and atoms, and ways to store it. */
(function () {
  var T = window.THREE, W = window.W360, X = W.X, M = W.M, rnd = W.rnd, frac = W.frac;

  /* a boiler or burner that makes steam, then turbine, generator, cooling and power lines */
  function steamPlant(K, o) {
    var from = function (n) { return function (c) { return c.s >= n; }; };
    var steam = [[-4.4, 3.4, 0], [-3.4, 3.7, 0], [-2.3, 2.8, 0], [-1.7, 1.55, 0]];
    var ret = [[-0.6, 0.55, 0], [-1.4, 0.3, 0.9], [-4.2, 0.3, 0.9], [-5, 0.8, 0]];
    K.tube(steam, 0.16, '#dfe6ee', { shell: true, o: 0.7 });
    K.tube(ret, 0.13, '#4f7fb5', { shell: true, o: 0.75 });
    K.flow(steam, 20, '#ffffff', 0.11, 0.35, { when: from(o.steam) });
    K.flow(ret, 16, '#4fb4ff', 0.09, 0.25, { when: from(o.steam) });
    var train = X.powerTrain(K, [-1.5, 1.25, 0], 0.95, { speed: function (c) { return c.s >= o.spin ? 1 : 0.04; } });
    K.box(4.6, 2.3, 2, '#d8d0c2', [-0.2, 1.2, 0], { shell: true, o: 0.18 });
    X.coolingTower(K, [1.6, 0, -3.1], 1);
    var cool = [[0, 0.5, -0.4], [0.4, 0.3, -2], [1.2, 0.3, -2.4]];
    K.tube(cool, 0.11, '#4f7fb5', { sharp: true });
    K.flow(cool, 8, '#ff9a6a', 0.09, 0.3, { sharp: true, when: from(o.spin) });
    X.sendOut(K, train.out, [4.4, 0], { dx: 3.4, when: from(o.spin) });
    K.label([-1.2, 2.65, 0], 'turbine|涡轮', { s: [o.spin, o.spin] });
    K.label(train.out, 'generator|发电机', { s: [o.spin, o.spin] });
    K.label([1.6, 4.2, -3.1], 'cooling tower: water vapour|冷却塔：冒的是水汽', { s: [o.spin, 9] });
  }

  /* ================= NUCLEAR ================= */
  W.topic({
    id: 'nuclear', cat: 'gen', e: '⚛️', n: 'Nuclear power|核能发电', t: 'Heat from splitting atoms|原子分裂放出的热',
    sky: 'day', thumb: { s: 2, k: 1 },
    params: [{ k: 'rod', n: 'Control rods pulled out|控制棒抽出多少', min: 0, max: 1, step: 0.1, val: 0.7 }],
    build: function (K, P) {
      X.ground(K, 24, 10, [0, 0, -0.6]);
      steamPlant(K, { steam: 3, spin: 4 });
      /* containment dome */
      var opt = { shell: true, o: 0.16 };
      K.cyl(2.6, 2.6, 3.6, '#e3e0d8', [-6.6, 1.8, 0], Object.assign({ open: true }, opt));
      K.dome(2.6, '#e3e0d8', [-6.6, 3.6, 0], opt);
      /* reactor vessel */
      K.cyl(0.95, 0.95, 2, '#8d98a8', [-7.4, 1.6, 0], { open: true, shell: true, o: 0.45 });
      K.dome(0.95, '#8d98a8', [-7.4, 2.6, 0], { shell: true, o: 0.45 });
      var bot = K.dome(0.95, '#8d98a8', [-7.4, 0.6, 0], { shell: true, o: 0.45 }); bot.rotation.x = Math.PI;
      var glow = K.cyl(0.6, 0.6, 1.1, '#4fd8ff', [-7.4, 1.4, 0], { o: 0.3, own: true, e: 0.9 });
      for (var i = -2; i <= 2; i++) for (var j = -2; j <= 2; j++) if (Math.abs(i) + Math.abs(j) < 4) K.cyl(0.055, 0.055, 1.15, '#e0a840', [-7.4 + i * 0.22, 1.4, j * 0.22], { metal: 0.5 });
      var rods = K.group();
      [[-0.11, -0.11], [0.11, 0.11], [-0.33, 0.11], [0.33, -0.11], [0.11, -0.33], [-0.11, 0.33]].forEach(function (p) { K.cyl(0.04, 0.04, 1.3, '#2b3442', [-7.4 + p[0], 1.45, p[1]], { p: rods }); });
      K.box(0.95, 0.12, 0.95, '#48515e', [-7.4, 2.14, 0], { p: rods });
      K.on(function (c) {
        var power = c.s === 0 ? 0 : P.rod;
        rods.position.y = (c.s === 0 ? 0 : P.rod) * 0.9;
        glow.material.emissiveIntensity = power * (1 + Math.sin(c.t * 5) * 0.1);
        glow.material.opacity = 0.1 + power * 0.35;
      });
      /* primary loop to the steam generator */
      var hot = [[-6.5, 2.1, 0], [-5.8, 2.4, 0], [-5.1, 2.3, 0]];
      var cold = [[-5.1, 0.9, 0], [-5.8, 0.55, 0], [-6.55, 0.9, 0]];
      K.tube(hot, 0.15, '#e07a4a', { shell: true, o: 0.75 }); K.tube(cold, 0.15, '#7a6ad0', { shell: true, o: 0.75 });
      K.flow(hot, 8, '#ffd0a0', 0.1, 0.5, { when: function (c) { return c.s >= 2; } });
      K.flow(cold, 8, '#b9a8ff', 0.1, 0.5, { when: function (c) { return c.s >= 2; } });
      K.cyl(0.55, 0.55, 2.4, '#c9d2dc', [-4.75, 2, 0], { shell: true, o: 0.45 });
      K.dome(0.55, '#c9d2dc', [-4.75, 3.2, 0], { shell: true, o: 0.45 });
      K.coil([-4.75, 1.75, 0], 0.36, 1.5, 6, 'y', '#e07a4a', 0.06);
      K.dots(60, '#ffffff', 0.14, function (i, v, c) { if (c.s < 3) return false; var u = frac(c.t * 0.5 + rnd(i)); v.set(-4.75 + (rnd(i + 1) - 0.5) * 0.7, 1.1 + u * 2.2, (rnd(i + 2) - 0.5) * 0.7); });
      K.label([-6.6, 6.5, 0], 'thick safety dome|厚实的安全壳', { s: [0, 0] });
      K.label([-7.4, 3.3, 0.9], 'control rods|控制棒', { s: [1, 1] });
      K.label([-8.3, 1.3, 1], 'reactor core|反应堆堆芯', { s: [1, 2] });
      K.label([-4.75, 3.9, 0.3], 'steam generator|蒸汽发生器', { s: [3, 3] });
      K.label([-5.8, 0.2, 0.6], 'sealed water loop|封闭的一回路水', { s: [2, 2] });
    },
    stages: [
      { n: 'A very safe house|层层保护', c: 'The reactor sits in a strong steel pot inside a thick concrete dome. This picture is simplified, for learning only.|反应堆装在坚固的钢制压力容器里，外面还有厚厚的混凝土穹顶。图是简化的，仅供学习。', cam: [-7, 7, 18], at: [-3.4, 2, -0.4], r: [['Fuel|燃料', 'uranium|铀']] },
      { n: 'Atoms split|原子分裂', c: 'A uranium atom hit by a neutron splits, giving heat and more neutrons. Control rods soak up neutrons to set the pace. Try the slider.|铀原子被中子击中后分裂，放出热和更多中子。控制棒吸收中子来控制快慢。拖拖滑杆。', cam: [-9, 3.4, 6], at: [-7.3, 1.7, 0], micro: 'fission', r: [['Reaction|反应', function (P) { return P.rod < 0.1 ? 'stopped|停止' : P.rod < 0.5 ? 'gentle|缓慢' : 'full|正常运行'; }]] },
      { n: 'Heat the sealed water|加热封闭的水', c: 'Water flows round the core and gets very hot. High pressure stops it boiling. It stays inside its own closed loop.|水流过堆芯变得很烫，高压让它不沸腾。这些水只在自己的封闭回路里转。', cam: [-6, 4, 8], at: [-6, 1.6, 0], r: [['Water|水温', 'about 300 °C|约 300 °C'], ['Pressure|压力', 'about 150 bar|约 150 个大气压']] },
      { n: 'Make clean steam|另一路水变蒸汽', c: 'The hot pipes boil a second, separate supply of water into steam.|热管子把另一路完全分开的水烧成蒸汽。', cam: [-3, 4.4, 8.6], at: [-4, 2, 0], micro: 'boil', r: [['Loops|水路', 'kept separate|互不混合']] },
      { n: 'Spin, cool, send|发电、冷却、送出', c: 'Steam spins the turbine, then cools back to water. The cloud from the tower is only water vapour.|蒸汽推动涡轮后冷凝回水。冷却塔冒出的白雾只是水汽。', cam: [1, 7, 17], at: [0, 1.8, -0.6], r: [['While running|运行时排放', 'almost no CO₂|几乎不排二氧化碳'], ['Challenge|难题', 'radioactive waste|放射性废料']] }
    ],
    micro: {
      boil: M.boil,
      fission: {
        n: 'Chain reaction|链式反应', c: 'One neutron splits one uranium atom into two smaller ones plus heat and new neutrons. Control rods catch the spare neutrons so the reaction stays steady.|一个中子让一个铀原子裂成两个较小的原子，放出热和新中子。控制棒抓走多余的中子，让反应保持平稳。', cam: [0, 0, 16], at: [0, 0, 0],
        build: function (K) {
          var spots = [[-4.4, 0], [-0.8, 2], [-0.8, -2], [2.8, 3.2], [2.8, -3.2]];
          function nucleus(x, y, r, n, seed) {
            var g = K.group([x, y, 0]);
            for (var i = 0; i < n; i++) {
              var u = rnd(i + seed) * 2 - 1, a = i * 2.4, s = Math.sqrt(1 - u * u), rr = r * Math.cbrt((i + 1) / n);
              K.ball(0.22, i % 5 < 2 ? '#e0563c' : '#8d98a8', [Math.cos(a) * s * rr, u * rr, Math.sin(a) * s * rr], { p: g });
            }
            return g;
          }
          var atoms = spots.map(function (p, i) { return { p: p, whole: nucleus(p[0], p[1], 0.8, 40, i), a: nucleus(p[0], p[1], 0.55, 17, i + 9), b: nucleus(p[0], p[1], 0.55, 17, i + 19), flash: K.ball(1.2, '#ffd23c', [p[0], p[1], 0], { o: 0.4, e: 1, own: true }) }; });
          var links = [[[-7, 0], 0, 0], [0, 1, 1], [0, 2, 1], [1, 3, 2], [2, 4, 2]];
          var ns = links.map(function () { return K.ball(0.2, '#35d07f', [0, 0, 0], { e: 0.9 }); });
          var spare = [1, 2].map(function () { return K.ball(0.2, '#35d07f', [0, 0, 0], { e: 0.9 }); });
          K.box(0.35, 3, 1.2, '#2b3442', [1.4, 0, 0]);
          K.on(function (c) {
            var t = (c.t % 7) / 7 * 4;
            atoms.forEach(function (a, i) {
              var when = i === 0 ? 0.8 : i < 3 ? 1.8 : 2.8, k = t - when;
              a.whole.visible = k < 0;
              a.whole.rotation.y = c.t;
              a.a.visible = a.b.visible = k >= 0;
              var d = Math.min(1.1, Math.max(0, k)) * 1.1;
              a.a.position.set(a.p[0] - d * 0.4, a.p[1] + d, 0);
              a.b.position.set(a.p[0] - d * 0.4, a.p[1] - d, 0);
              a.flash.visible = k >= 0 && k < 0.45;
              a.flash.scale.setScalar(0.4 + Math.max(0, k) * 2.5);
            });
            links.forEach(function (l, i) {
              var from = Array.isArray(l[0]) ? l[0] : spots[l[0]], to = spots[l[1]], k = t - l[2], n = ns[i];
              n.visible = k >= 0 && k < 0.8;
              n.position.set(from[0] + (to[0] - from[0]) * k / 0.8, from[1] + (to[1] - from[1]) * k / 0.8, 0.5);
            });
            spare.forEach(function (n, i) {
              var k = t - 1.8, from = spots[i + 1];
              n.visible = k >= 0 && k < 0.8;
              n.position.set(from[0] + (1.4 - from[0]) * k / 0.8, from[1] * (1 - k / 1.6), 0.5);
            });
          });
          K.label([-4.4, -1.7, 0], 'uranium atom|铀原子');
          K.label([1.4, 0, 0.8], 'control rod|控制棒');
          K.label([-6, 1, 0], 'neutron (green)|中子（绿）');
        }
      }
    },
    safe: 'Nuclear plants are run by trained experts under strict safety rules. Never touch anything marked with the radiation sign.|核电站由受过专门训练的人员按严格规定运行。看到辐射警告标志的东西绝对不要碰。',
    facts: [
      'A uranium fuel pellet about the size of a fingertip holds as much energy as roughly a tonne of coal.|指尖大小的铀燃料芯块，能量约相当于一吨煤。',
      'Used fuel stays radioactive for a very long time and must be stored with great care.|用过的燃料很长时间都有放射性，必须非常小心地保存。',
      'Malaysia has no nuclear power station today; it has a small research reactor.|马来西亚目前没有核电站，只有一座小型研究堆。'
    ],
    quiz: [
      ['What do control rods do?|控制棒做什么？', ['Soak up neutrons|吸收中子', 'Stir the water|搅水', 'Make steam|直接造蒸汽'], 0],
      ['What is the white cloud from the cooling tower?|冷却塔的白雾是什么？', ['Water vapour|水汽', 'Smoke from fire|火的浓烟', 'Uranium|铀'], 0],
      ['What splits in a reactor?|反应堆里什么在分裂？', ['Uranium atoms|铀原子', 'Water drops|水滴', 'Rocks|石头'], 0]
    ]
  });

  /* ================= COAL ================= */
  W.topic({
    id: 'coal', cat: 'gen', e: '🪨', n: 'Coal power|燃煤发电', t: 'Burning rock from ancient forests|燃烧远古森林变成的石头',
    sky: 'day', thumb: { s: 2, k: 1 },
    build: function (K) {
      X.ground(K, 24, 10, [0, 0, -0.6]);
      steamPlant(K, { steam: 2, spin: 3 });
      for (var i = 0; i < 110; i++) {
        var r = Math.sqrt(rnd(i)) * 1.5, a = rnd(i + 1) * 6.28;
        K.ball(0.16 + rnd(i + 2) * 0.12, '#2d3036', [-9.4 + Math.cos(a) * r, (1.5 - r) * 0.7 * rnd(i + 3) + 0.1, Math.sin(a) * r]);
      }
      var belt = [[-9, 0.8, 0.2], [-6.9, 2, 0.2]];
      K.tube(belt, 0.09, '#48515e');
      K.flow(belt, 12, '#22252b', 0.14, 0.2);
      K.box(0.7, 0.6, 0.7, '#8b97a5', [-6.8, 1.9, 0.2], { shell: true });
      K.box(2.2, 3.6, 2, '#b98f77', [-5.2, 1.85, 0], { shell: true, o: 0.35 });
      for (var p = 0; p < 6; p++) K.rod([-6.05 + p * 0.34, 0.7, -0.7], [-6.05 + p * 0.34, 3.4, -0.7], 0.06, '#c9d2dc');
      for (var f = 0; f < 3; f++) (function (f) {
        var fl = K.cone(0.34, 1.1, f === 1 ? '#ffd02e' : '#ff7a1f', [-5.8 + f * 0.6, 0.85, 0.1], { e: 1, own: true, o: 0.9 });
        K.on(function (c) { fl.visible = c.s >= 1; fl.scale.set(1, 0.8 + Math.sin(c.t * 11 + f * 2) * 0.25, 1); });
      })(f);
      K.box(1.4, 1.2, 1.2, '#9aa4b2', [-5.2, 0.6, -2.6], { shell: true });
      var flue = [[-5.2, 3.6, -0.6], [-5.2, 3.9, -2], [-5.2, 1.3, -2.6]];
      K.tube(flue, 0.2, '#8d7a6a', { shell: true, o: 0.75 });
      K.flow(flue, 12, '#6b6b6b', 0.12, 0.3, { when: function (c) { return c.s >= 4; } });
      K.cyl(0.28, 0.4, 6, '#cfc8bd', [-3.3, 3, -3.6]);
      [4.6, 5.4].forEach(function (y) { K.cyl(0.33, 0.33, 0.3, '#d6453d', [-3.3, y, -3.6]); });
      K.tube([[-4.5, 0.6, -2.6], [-3.9, 0.6, -3], [-3.3, 0.7, -3.6]], 0.18, '#8d7a6a');
      X.plume(K, [-3.3, 6, -3.6], '#9aa0a8', { n: 80, size: 0.85, h: 2.6, drift: 2.4, when: function (c) { return c.s >= 1; } });
      K.label([-9.4, 1.8, 0], 'coal pile|煤堆', { s: [0, 0] });
      K.label([-6.8, 2.6, 0.2], 'crushed to powder|磨成粉', { s: [0, 1] });
      K.label([-5.2, 4.2, 0.6], 'boiler|锅炉', { s: [1, 2] });
      K.label([-5.2, 1.6, -3.3], 'filters catch ash|除尘器抓灰', { s: [4, 4] });
      K.label([-3.3, 7.3, -3.6], 'chimney gas: CO₂|烟囱：二氧化碳', { s: [4, 4] });
    },
    stages: [
      { n: 'Coal to powder|煤磨成粉', c: 'Coal formed from plants buried millions of years ago. It is crushed fine as flour so it burns quickly.|煤是几百万年前埋在地下的植物变成的。磨得像面粉一样细，才烧得快。', cam: [-11, 6, 15], at: [-6, 1.6, 0], r: [['Fuel|燃料', 'non-renewable|不可再生']] },
      { n: 'Burn it|燃烧', c: 'The powder burns in a tall boiler at fierce heat.|煤粉在高大的锅炉里猛烈燃烧。', cam: [-7, 3.4, 7], at: [-5.2, 1.6, 0], micro: 'burn', r: [['Flame|火焰', 'about 1300 °C or more|约 1300 °C 以上']] },
      { n: 'Water to steam|烧水成蒸汽', c: 'Pipes full of water line the boiler. The water turns to high-pressure steam.|锅炉里布满水管，水变成高压蒸汽。', cam: [-5, 5, 10], at: [-3.6, 2.2, 0], micro: 'boil', r: [['Steam|蒸汽', '500 °C+, very high pressure|500 °C 以上，高压']] },
      { n: 'Spin the generator|推动发电机', c: 'Steam blasts the turbine blades round, turning the generator. Then it is cooled back to water.|蒸汽冲得涡轮飞转，带动发电机，之后冷凝回水。', cam: [1, 4.6, 11], at: [0.2, 1.4, -0.3], r: [['Turbine|涡轮', '3000 turns a minute on a 50 Hz grid|50 赫兹电网下每分钟 3000 转']] },
      { n: 'Smoke and climate|废气与气候', c: 'Filters catch ash and harmful gases, but lots of carbon dioxide still goes up, warming the planet.|过滤装置能抓住灰和有害气体，但大量二氧化碳仍排出去，使地球变暖。', cam: [-9, 8, 17], at: [-3.4, 2.8, -1.6], r: [['CO₂|二氧化碳', 'the most of any power source|各类电源中最多']] }
    ],
    micro: { burn: M.burn(false), boil: M.boil },
    facts: [
      'Coal has powered factories and trains since the Industrial Revolution.|从工业革命起，煤就为工厂和火车提供动力。',
      'Many countries are planning to burn less coal to fight climate change.|为了应对气候变化，很多国家计划少烧煤。'
    ],
    quiz: [
      ['Coal comes from…|煤是从哪里来的？', ['Ancient buried plants|远古埋藏的植物', 'Factories|工厂造的', 'The Moon|月球'], 0],
      ['What spins the turbine?|什么推动涡轮？', ['Steam|蒸汽', 'Coal lumps|煤块', 'Smoke alone|只靠烟'], 0]
    ]
  });

  /* ================= GAS ================= */
  W.topic({
    id: 'gas', cat: 'gen', e: '🔥', n: 'Natural gas power|天然气发电', t: 'A jet engine plus a steam turbine|喷气式引擎加蒸汽轮机',
    sky: 'day', thumb: { s: 1, k: 1 },
    build: function (K) {
      X.ground(K, 24, 10, [0, 0, -0.6]);
      /* gas turbine */
      var feed = [[-11.5, 0.25, 1.6], [-7.6, 0.25, 1.6], [-6.9, 1.4, 0.3]];
      K.tube(feed, 0.14, '#e0b23c', { sharp: true, shell: true, o: 0.8 });
      K.flow(feed, 18, '#fff2a8', 0.09, 0.3, { sharp: true });
      var comp = [];
      for (var i = 0; i < 4; i++) comp.push(K.rotor(18, 0.14, 0.75 - i * 0.11, '#aab4c2', [-8.4 + i * 0.3, 1.4, 0]));
      K.cyl(0.55, 0.55, 1, '#c5774a', [-6.8, 1.4, 0], { rz: Math.PI / 2, shell: true, o: 0.6 });
      var turb = [0, 1, 2].map(function (i) { return K.rotor(18, 0.15, 0.45 + i * 0.09, '#e3c9a0', [-5.9 + i * 0.28, 1.4, 0]); });
      K.cyl(0.95, 0.95, 3.8, '#9aa4b2', [-6.9, 1.4, 0], { rz: Math.PI / 2, shell: true, open: true, o: 0.18 });
      K.cyl(0.08, 0.08, 4.4, '#8b97a5', [-7.1, 1.4, 0], { rz: Math.PI / 2 });
      var g1 = K.generator([-9.9, 1.4, 0], 0.8);
      var fire = K.cone(0.4, 1.3, '#ff8a1f', [-6.6, 1.4, 0], { rz: -Math.PI / 2, e: 1, own: true, o: 0.85 });
      var ang = 0;
      K.on(function (c) {
        var run = c.s >= 1;
        ang += c.dt * (run ? 8 : 1);
        comp.concat(turb).forEach(function (r) { r.rotation.x = ang; });
        g1.spin(ang);
        fire.visible = run;
        fire.scale.set(1, 1 + Math.sin(c.t * 14) * 0.15, 1);
      });
      K.dots(100, '#bfe6ff', 0.11, function (i, v, c) { var u = frac(c.t * 0.7 + rnd(i)); var a = rnd(i + 1) * 6.28, r = 0.2 + rnd(i + 2) * 0.6 * (1 - u * 0.5); v.set(-10 + u * 3, 1.4 + Math.cos(a) * r, Math.sin(a) * r); if (u < 0.4) return false; });
      var hot = [[-5, 1.4, 0], [-4.4, 1.6, 0], [-4, 2.4, 0]];
      K.tube(hot, 0.45, '#d9825a', { shell: true, o: 0.45 });
      K.flow(hot, 14, '#ff9a4a', 0.13, 0.5, { jit: 0.4, when: function (c) { return c.s >= 2; } });
      K.box(1.4, 2.8, 1.6, '#c9d2dc', [-3.5, 2.6, 0], { shell: true, o: 0.35 });
      for (var k = 0; k < 4; k++) K.coil([-3.5, 1.7 + k * 0.6, 0], 0.5, 1, 4, 'x', '#4f7fb5', 0.05);
      var steam = [[-2.8, 3.6, 0], [-2, 3.3, 0], [-1.6, 1.6, 0]];
      K.tube(steam, 0.15, '#dfe6ee', { shell: true, o: 0.75 });
      K.flow(steam, 12, '#ffffff', 0.11, 0.4, { when: function (c) { return c.s >= 3; } });
      var train = X.powerTrain(K, [-1.4, 1.25, 0], 0.95, { speed: function (c) { return c.s >= 3 ? 1 : 0.04; } });
      X.coolingTower(K, [1.6, 0, -3.1], 0.9);
      K.cyl(0.25, 0.3, 4.6, '#cfc8bd', [-4.6, 2.3, -2]);
      X.plume(K, [-4.6, 4.6, -2], '#cfd4da', { n: 34, size: 0.55, h: 2, when: function (c) { return c.s >= 2; } });
      X.sendOut(K, train.out, [4.4, 0], { dx: 3.4, when: function (c) { return c.s >= 3; } });
      var w1 = [[-9.9, 2.1, 0], [-7, 4.4, 2], [0, 4, 2], [4.4, 1.35, 0]];
      K.tube(w1, 0.025, '#333d4a');
      K.flow(w1, 14, '#ffd21f', 0.09, 0.3, { when: function (c) { return c.s >= 1; } });
      K.label([-9.2, 0.6, 1.8], 'gas pipe|天然气管道', { s: [0, 0] });
      K.label([-8, 2.6, 0], 'compressor|压气机', { s: [0, 1] });
      K.label([-6.6, 2.6, 0.6], 'burner|燃烧室', { s: [1, 1] });
      K.label([-9.9, 2.6, 0], 'generator 1|发电机 1', { s: [1, 1] });
      K.label([-3.5, 4.4, 0.6], 'heat recovery boiler|余热锅炉', { s: [2, 2] });
      K.label([0, 2.7, 0], 'steam turbine + generator 2|蒸汽轮机＋发电机 2', { s: [3, 3] });
    },
    stages: [
      { n: 'Gas and squeezed air|天然气和压缩空气', c: 'Gas arrives by pipe. Spinning fans squeeze air very tightly.|天然气从管道送来。旋转的叶片把空气压得很紧。', cam: [-12.5, 5.4, 13.5], at: [-7.8, 1.4, 0], r: [['Gas is mostly|主要成分', 'methane|甲烷']] },
      { n: 'Burn and blast|燃烧喷射', c: 'Gas burns in the squeezed air. The hot blast spins a turbine and the first generator, like a jet engine bolted to the ground.|天然气在压缩空气里燃烧，热气流推动涡轮和第一台发电机，像固定在地上的喷气引擎。', cam: [-7, 3.4, 7], at: [-7, 1.4, 0], micro: 'burn', r: [['Hot gas|燃气温度', 'above 1200 °C|超过 1200 °C']] },
      { n: 'Catch the leftover heat|回收余热', c: 'The exhaust is still very hot, so it boils water in a second unit.|排气还很烫，用它在第二套装置里把水烧开。', cam: [-3.4, 4.4, 8], at: [-3.8, 2.2, 0], micro: 'boil', r: [['Exhaust|排气', 'about 600 °C|约 600 °C']] },
      { n: 'Second turbine|第二台涡轮', c: 'That steam spins another turbine. Using heat twice is called a combined cycle.|蒸汽再推动一台涡轮。热量用两次，叫“联合循环”。', cam: [1, 5, 13], at: [-1, 1.6, -0.3], r: [['Fuel turned to power|燃料变电', 'about 60%|约 60%'], ['CO₂ vs coal|二氧化碳对比煤', 'about half|约一半']] }
    ],
    micro: { burn: M.burn(true), boil: M.boil },
    facts: [
      'Natural gas is one of Malaysia’s main sources of electricity, much of it from offshore fields.|天然气是马来西亚主要发电来源之一，很多来自海上气田。',
      'Gas turbines can start quickly, which helps when demand jumps.|燃气轮机启动快，用电突增时很有用。'
    ],
    quiz: [
      ['What does "combined cycle" mean?|“联合循环”是什么意思？', ['The heat is used twice|热量用两次', 'Two bicycles|两辆脚踏车', 'Gas and water mixed|气和水混在一起'], 0],
      ['Gas is mostly…|天然气主要是…', ['Methane|甲烷', 'Oxygen|氧气', 'Petrol|汽油'], 0]
    ]
  });

  /* ================= BIOMASS AND WASTE ================= */
  W.topic({
    id: 'bio', cat: 'gen', e: '🌴', n: 'Biomass and waste|生物质与垃圾发电', t: 'Power from plant leftovers and rubbish gas|用植物废料和沼气发电',
    sky: 'day', thumb: { s: 1, k: 1 },
    build: function (K) {
      X.ground(K, 24, 10, [0, 0, -0.6]);
      steamPlant(K, { steam: 2, spin: 2 });
      function palm(x, z, s) {
        var g = K.group([x, 0, z]); g.scale.setScalar(s);
        K.cyl(0.14, 0.2, 2.2, '#8a6a42', [0, 1.1, 0], { p: g });
        for (var i = 0; i < 7; i++) {
          var a = i * 0.9;
          var f = K.cone(0.22, 1.4, '#3f8f47', [Math.cos(a) * 0.6, 2.25, Math.sin(a) * 0.6], { p: g });
          f.rotation.set(Math.sin(a) * 1.75, 0, -Math.cos(a) * 1.75); f.scale.z = 0.35;
        }
      }
      [[-11.2, -2.4], [-9.6, -3.4], [-11, 1.4], [-8, -3.6]].forEach(function (p, i) { palm(p[0], p[1], 0.9 + (i % 2) * 0.2); });
      for (var i = 0; i < 70; i++) K.ball(0.15 + rnd(i) * 0.1, i % 3 ? '#b98a4a' : '#8f6a36', [-8.6 + (rnd(i + 1) - 0.5) * 2, rnd(i + 2) * 0.7 * (1 - Math.abs(rnd(i + 1) - 0.5) * 1.4) + 0.1, (rnd(i + 3) - 0.5) * 1.6]);
      var belt = [[-8.4, 0.9, 0.2], [-6.2, 1.6, 0.2]];
      K.tube(belt, 0.09, '#48515e'); K.flow(belt, 11, '#a5793f', 0.14, 0.2);
      K.box(2, 3, 1.8, '#b98f77', [-5.2, 1.55, 0], { shell: true, o: 0.35 });
      for (var f = 0; f < 3; f++) (function (f) { var fl = K.cone(0.3, 0.95, f === 1 ? '#ffd02e' : '#ff7a1f', [-5.75 + f * 0.55, 0.8, 0.2], { e: 1, own: true, o: 0.9 }); K.on(function (c) { fl.visible = c.s >= 1; fl.scale.y = 0.8 + Math.sin(c.t * 10 + f) * 0.25; }); })(f);
      /* biogas tank */
      K.cyl(1.2, 1.2, 1, '#8b7a55', [-7, 0.5, -3], { shell: true, o: 0.6 });
      K.dome(1.2, '#4f8f5a', [-7, 1, -3], { shell: true, o: 0.6 });
      K.dots(60, '#e8ff9a', 0.14, function (i, v, c) { var u = frac(c.t * 0.3 + rnd(i)); v.set(-7 + (rnd(i + 1) - 0.5) * 1.6, 0.2 + u * 1.6, -3 + (rnd(i + 2) - 0.5) * 1.6); });
      var gp = [[-5.9, 1.2, -2.8], [-4.8, 1.4, -1.9], [-5.2, 0.9, -0.9]];
      K.tube(gp, 0.08, '#e0b23c'); K.flow(gp, 8, '#e8ff9a', 0.08, 0.35, { when: function (c) { return c.s >= 3; } });
      K.cyl(0.22, 0.28, 3.8, '#cfc8bd', [-4, 1.9, -2.2]);
      X.plume(K, [-4, 3.8, -2.2], '#c4c9cf', { n: 34, size: 0.55, h: 1.8, when: function (c) { return c.s >= 1; } });
      K.label([-10.4, 3, -1.6], 'oil palm, rice husk, wood|油棕、稻壳、木料', { s: [0, 0] });
      K.label([-8.6, 1.5, 0], 'leftovers|废料', { s: [0, 1] });
      K.label([-5.2, 3.6, 0.5], 'boiler|锅炉', { s: [1, 2] });
      K.label([-7, 2.6, -3], 'biogas digester|沼气池', { s: [3, 3] });
    },
    stages: [
      { n: 'Collect leftovers|收集废料', c: 'Palm shells, rice husks and wood chips would otherwise be thrown away.|油棕壳、稻壳、木屑，本来可能被丢掉。', cam: [-12, 5, 13], at: [-7.4, 1.2, -0.5], r: [['Source|来源', 'farms and mills|农场和加工厂']] },
      { n: 'Burn for heat|燃烧取热', c: 'They are burned to boil water. New plants take the carbon back as they grow, if replanting keeps up.|燃烧来烧水。只要持续补种，新植物生长时会把碳吸回去。', cam: [-8, 3.6, 8], at: [-5.6, 1.4, 0], micro: 'boil', r: [['Also releases|也会排放', 'smoke and CO₂|烟和二氧化碳']] },
      { n: 'Steam makes power|蒸汽发电', c: 'Just like a coal plant: steam, turbine, generator.|和燃煤电厂一样：蒸汽、涡轮、发电机。', cam: [1, 6, 14], at: [-0.8, 1.6, -0.6], r: [['Often used by|常用在', 'mills, for their own power|工厂自用']] },
      { n: 'Gas from rotting waste|腐烂废物产沼气', c: 'In a sealed tank, microbes digest food waste and palm mill water, making methane gas that can be burned.|密封罐里，微生物分解厨余和榨油废水，产生可以燃烧的甲烷。', cam: [-12, 4, 5], at: [-6.4, 1, -2.2], micro: 'digest', r: [['Gas|气体', 'methane|甲烷']] }
    ],
    micro: {
      boil: M.boil,
      digest: {
        n: 'Microbes making biogas|微生物制造沼气', c: 'Tiny microbes that live without oxygen munch the waste and give off bubbles of methane and carbon dioxide.|不需要氧气的小微生物吃掉废物，冒出甲烷和二氧化碳气泡。', cam: [0, 0, 14], at: [0, 0, 0],
        build: function (K) {
          for (var i = 0; i < 12; i++) (function (i) {
            var g = K.group([(rnd(i) - 0.5) * 9, (rnd(i + 1) - 0.5) * 5 - 1, (rnd(i + 2) - 0.5) * 2]);
            var b = K.ball(0.45, i % 2 ? '#5fae8f' : '#9a7ad0', [0, 0, 0], { p: g }); b.scale.set(1.8, 0.8, 0.8);
            K.on(function (c) { g.rotation.z = Math.sin(c.t + i) * 0.7 + i; g.position.x += Math.sin(c.t * 0.8 + i) * 0.004; });
          })(i);
          for (var k = 0; k < 16; k++) K.ball(0.3 + rnd(k) * 0.25, '#8a6a42', [(rnd(k + 5) - 0.5) * 9, -3 + rnd(k + 6) * 1.6, (rnd(k + 7) - 0.5) * 2], { rough: 1 });
          K.swarm(30, 0.2, '#e8ff9a', function (i, d, c) { var u = frac(c.t * 0.16 + rnd(i)); d.position.set((rnd(i + 3) - 0.5) * 9 + Math.sin(c.t * 2 + i) * 0.2, -2.4 + u * 6.4, 0.6); d.scale.setScalar(0.4 + u); }, { o: 0.7 });
          K.label([3.6, 3.4, 0], 'biogas bubbles|沼气泡');
          K.label([-3.6, -3.4, 0], 'food and farm waste|厨余和农业废物');
        }
      }
    },
    facts: [
      'Malaysia’s palm oil mills produce many shells and fibres that can fuel boilers.|马来西亚的油棕厂产生大量果壳和纤维，可当锅炉燃料。',
      'Catching methane from waste also stops a strong greenhouse gas escaping.|收集废物里的甲烷，也避免了这种强温室气体逸散。'
    ],
    quiz: [
      ['What makes biogas?|沼气是谁制造的？', ['Microbes|微生物', 'Magnets|磁铁', 'Clouds|云'], 0],
      ['Which is biomass?|哪个是生物质？', ['Rice husks|稻壳', 'Iron nails|铁钉', 'Glass|玻璃'], 0]
    ]
  });

  /* ================= DIESEL ================= */
  W.topic({
    id: 'diesel', cat: 'gen', e: '🛢️', n: 'Oil and diesel generator|柴油发电机', t: 'Backup power for islands and hospitals|海岛和医院的后备电源',
    sky: 'day', thumb: { s: 1, k: 1 },
    build: function (K) {
      X.ground(K, 20, 9, [0, 0, -0.5]);
      K.cyl(0.8, 0.8, 2.2, '#d6453d', [-6.4, 1, 0], { rz: Math.PI / 2, shell: true });
      var fuel = [[-5.3, 0.9, 0], [-4.6, 0.5, 0.9], [-3.4, 1.7, 0.4]];
      K.tube(fuel, 0.07, '#8a6a2a'); K.flow(fuel, 10, '#e0a82a', 0.08, 0.3);
      K.box(3.2, 1.3, 1.3, '#5b6675', [-2.2, 0.75, 0], { shell: true, o: 0.45 });
      var pistons = [], cranks = [];
      for (var i = 0; i < 4; i++) {
        var x = -3.4 + i * 0.8;
        K.cyl(0.29, 0.29, 1.25, '#c9d2dc', [x, 2.05, 0], { open: true, shell: true, o: 0.35 });
        pistons.push(K.cyl(0.26, 0.26, 0.34, '#d98324', [x, 1.9, 0], { metal: 0.5 }));
        cranks.push(K.rod([x, 0.75, 0], [x, 1.75, 0], 0.05, '#8b97a5'));
        (function (i, x) {
          var bang = K.ball(0.27, '#ffb020', [x, 2.45, 0], { e: 1, own: true, o: 0.85 });
          K.on(function (c) { bang.visible = c.s >= 1 && Math.floor(c.t * 3 + i * 1.0) % 4 === 0; });
        })(i, x);
      }
      var a = 0;
      K.on(function (c) {
        a += c.dt * 7;
        pistons.forEach(function (p, i) {
          var y = 1.82 + Math.sin(a + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.33;
          p.position.y = y;
          cranks[i].position.y = (0.75 + y) / 2; cranks[i].scale.y = y - 0.75;
        });
      });
      X.powerTrain(K, [-1, 0.9, 0], 0.85, { noRotor: true });
      K.cyl(0.14, 0.14, 2.6, '#48515e', [-3.6, 2.6, -0.5]);
      X.plume(K, [-3.6, 3.9, -0.5], '#8a9098', { n: 40, size: 0.55, h: 2, when: function (c) { return c.s >= 1; } });
      X.transformer(K, [3.2, 0, 0], 0.9);
      var out = [[1.05, 1.6, 0], [2, 2.2, 0], [3.2, 1.2, 0]];
      K.tube(out, 0.04, '#333d4a'); K.flow(out, 10, '#ffd21f', 0.09, 0.45, { when: function (c) { return c.s >= 2; } });
      K.box(3, 2.4, 2, '#eef2f6', [6.6, 1.2, -0.6], { shell: true, o: 0.4 });
      K.box(0.2, 0.7, 0.06, '#d6453d', [6.6, 1.7, 0.45]); K.box(0.7, 0.2, 0.06, '#d6453d', [6.6, 1.7, 0.45]);
      var win = K.group();
      [-0.9, 0.9].forEach(function (x) { K.box(0.55, 0.5, 0.04, '#ffe27a', [6.6 + x, 1, 0.44], { p: win, e: 1 }); });
      K.on(function (c) { win.visible = c.s >= 2; });
      var line = [[3.2, 1.2, 0], [4.4, 1.9, 0], [5.2, 1.6, -0.2]];
      K.tube(line, 0.03, '#333d4a'); K.flow(line, 8, '#ffd21f', 0.08, 0.4, { when: function (c) { return c.s >= 2; } });
      K.label([-6.4, 2.2, 0], 'fuel tank|油箱', { s: [0, 0] });
      K.label([-2.2, 3.2, 0.4], 'engine pistons|引擎活塞', { s: [1, 1] });
      K.label([1, 2.2, 0], 'generator|发电机', { s: [2, 2] });
      K.label([6.6, 2.9, 0], 'hospital keeps working|医院照常运作', { s: [2, 2] });
    },
    stages: [
      { n: 'Fuel from oil|石油燃料', c: 'Diesel is separated from crude oil in a refinery and stored in a tank.|柴油是炼油厂从原油里分出来的，储存在油箱里。', cam: [-9, 4, 9], at: [-4, 1.4, 0], r: [['Fuel|燃料', 'non-renewable|不可再生']] },
      { n: 'Bang, bang, spin|爆发推动', c: 'Air is squeezed so hard it gets hot, fuel sprays in and burns, and the pistons turn a shaft.|空气被压得发烫，喷入燃油就燃烧，活塞推着主轴转。', cam: [-4, 3.6, 6.4], at: [-2.2, 1.6, 0], r: [['Spark plug|火花塞', 'not needed in diesel|柴油机不需要']] },
      { n: 'Power when it matters|关键时刻有电', c: 'The shaft turns a generator. Hospitals, data centres and small islands keep these ready.|主轴带动发电机。医院、数据中心和小岛常备着它。', cam: [3, 5.4, 13], at: [1, 1.4, 0], micro: 'coil', r: [['Start|启动', 'within seconds|几秒钟'], ['Drawback|缺点', 'costly, noisy, smoky|贵、吵、有废气']] }
    ],
    micro: { coil: M.coil },
    safe: 'A generator makes deadly fumes. It must never run inside a house; only adults may operate it.|发电机排出致命废气，绝不能在屋里开，只能由大人操作。',
    facts: ['Some islands around Sabah and elsewhere still depend on diesel generators.|沙巴一些离岛等地区仍靠柴油发电机供电。', 'Solar panels with batteries can cut how much diesel is burned.|太阳能加电池能减少烧柴油。'],
    quiz: [
      ['Who keeps backup generators?|谁会备用发电机？', ['Hospitals|医院', 'Fish|鱼', 'Clouds|云'], 0],
      ['Where must a generator never run?|发电机绝不能在哪里开？', ['Inside the house|屋子里面', 'Outdoors|户外', 'In a yard|院子里'], 0]
    ]
  });
})();
