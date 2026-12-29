/* Electricity from sun, rivers, wind, the sea and the earth's heat. */
(function () {
  var T = window.THREE, W = window.W360, X = W.X, M = W.M, rnd = W.rnd, frac = W.frac;
  var renew = 'Renewable|可再生能源';

  /* ================= SOLAR ================= */
  W.topic({
    id: 'solar', cat: 'gen', e: '☀️', n: 'Solar panels|太阳能板', t: 'Sunlight straight into electricity|阳光直接变成电',
    sky: 'day', thumb: { s: 0, k: 0.9 },
    params: [{ k: 'cloud', n: 'Cloudiness|云量', min: 0, max: 1, step: 0.1, val: 0 }],
    build: function (K, P) {
      X.ground(K, 22, 10, [0, 0, 0]);
      var sun = K.sun([-7.5, 7.6, -3], 0.9);
      var cl = K.cloud([-5, 5.8, -1.4], 1.9, 0.6, 1, 28, '#dfe7f0', { size: 1.4, o: 0.9 });
      K.on(function () { K.fade(cl, P.cloud); K.dim = P.cloud * 0.35; });
      K.house([2.6, 0, -0.6], { w: 4, h: 2, d: 2.6, roof: '#b85a3c', gable: 1.1 });
      var tilt = 0.633;
      var roof = K.group([2.6, 2.7, 0.19]);
      roof.rotation.x = tilt;
      for (var i = 0; i < 4; i++) for (var j = 0; j < 2; j++) {
        K.box(0.76, 0.07, 0.72, '#20407c', [-1.23 + i * 0.82, 0.04, -0.4 + j * 0.78], { p: roof, metal: 0.45, rough: 0.25 });
        [-0.19, 0.19].forEach(function (x) { K.box(0.015, 0.012, 0.72, '#dfe6ee', [-1.23 + i * 0.82 + x, 0.082, -0.4 + j * 0.78], { p: roof }); });
      }
      K.dots(260, '#ffd93c', 0.15, function (i, v, c) {
        if (i > 260 * (1 - P.cloud * 0.75)) return false;
        var u = frac(c.t * 0.45 + rnd(i));
        var tx = 1 + rnd(i + 1) * 3.2, ty = 2.8 + (rnd(i + 2) - 0.5) * 0.7, tz = 0.25 - (ty - 2.8) * 1.3;
        v.set(-7.5 + (tx + 7.5) * u, 7.6 + (ty - 7.6) * u, -3 + (tz + 3) * u);
      });
      K.box(0.7, 0.9, 0.3, '#e9edf2', [5.3, 1.3, 0.2]);
      K.box(0.42, 0.2, 0.03, '#35d07f', [5.3, 1.5, 0.37], { e: 0.8 });
      var dc = [[4.2, 2.3, 0.85], [5, 2.3, 0.7], [5.3, 1.75, 0.3]];
      var ac = [[5.3, 0.85, 0.3], [5.2, 0.45, 0.9], [3.6, 0.45, 0.9], [2.6, 1.2, 0.3]];
      var out = [[5.6, 1.2, 0.2], [6.8, 1.6, 0.4], [8.4, 2.6, 0.4]];
      K.tube(dc, 0.035, '#d6453d'); K.tube(ac, 0.035, '#2f6fd0'); K.tube(out, 0.03, '#333d4a');
      var amt = function (i) { return function (c) { return c.s >= 2 && i < 10 * (1 - P.cloud * 0.8); }; };
      K.flow(dc, 8, '#ff6a4a', 0.09, 0.45, { when: function (c) { return c.s >= 2; } });
      K.flow(ac, 10, '#4fb4ff', 0.09, 0.4, { when: function (c) { return c.s >= 3; } });
      K.flow(out, 8, '#ffd21f', 0.09, 0.4, { when: function (c) { return c.s >= 4; } });
      X.pole(K, [8.4, 0, 0.4], 2.7);
      var bulb = K.ball(0.16, '#ffe27a', [2.6, 1.35, 0.3], { own: true, e: 1 });
      K.on(function (c) { bulb.material.emissiveIntensity = c.s >= 3 ? Math.max(0.1, 1.2 - P.cloud) : 0.05; });
      /* a small solar farm */
      for (var f = 0; f < 3; f++) for (var g = 0; g < 3; g++) {
        K.box(1.3, 0.06, 0.8, '#20407c', [-7 + f * 1.55, 0.6, -2.4 + g * 1.7], { rx: 0.45, metal: 0.45, rough: 0.25 });
        K.cyl(0.04, 0.04, 0.6, '#8b97a5', [-7 + f * 1.55, 0.3, -2.4 + g * 1.7]);
      }
      K.label([-7.5, 8.9, -3], 'the Sun, 150 million km away|太阳，约 1.5 亿公里远', { s: [0, 0] });
      K.label([2.6, 3.9, 0.2], 'solar panels|太阳能板', { s: [0, 1] });
      K.label([5.3, 2.2, 0.2], 'inverter|逆变器', { s: [3, 3], i: 'It flips one-way current (DC) back and forth into alternating current (AC) that the house uses.|把单方向的直流电变成家里用的交流电。' });
      K.label([-5.4, 1.5, 0], 'solar farm|太阳能电站', { s: [4, 4] });
    },
    stages: [
      { n: 'Light arrives|阳光到达', c: 'Sunlight travels about 8 minutes to reach us, in tiny packets of energy called photons.|阳光走约 8 分钟到达地球，是一粒粒叫“光子”的能量。', cam: [-3, 7, 18], at: [-1.6, 3.4, -0.5], r: [['Strong sun|晴天阳光', 'about 1000 W per m²|每平方米约 1000 瓦']] },
      { n: 'Electrons break free|电子被撞出', c: 'Inside each silicon cell, light knocks electrons loose. A built-in one-way layer pushes them all the same direction.|硅电池片里，光把电子撞出来。内部的“单行道”结构把它们推向同一方向。', cam: [2, 6, 7], at: [2.6, 3.1, 0.4], micro: 'pv', r: [['One cell|一片电池', 'about 0.5–0.7 V|约 0.5–0.7 伏']] },
      { n: 'Direct current|直流电', c: 'Many cells are joined in a chain to add up the voltage. The current flows one way only: DC.|很多电池片串起来，电压加在一起。电流只朝一个方向流，叫直流电。', cam: [6.5, 5, 8], at: [3.8, 2.3, 0.4], r: [['Panel gives|一块板', 'about 400–600 W peak|峰值约 400–600 瓦']] },
      { n: 'Inverter|逆变器', c: 'The inverter turns DC into AC for lights, fans and fridges.|逆变器把直流电变成交流电，供灯、风扇和冰箱使用。', cam: [8, 3.4, 7], at: [4.4, 1.5, 0.3], r: [['Output|输出', '240 V, 50 Hz']] },
      { n: 'Share with the grid|多余的电送上网', c: 'Spare power can go out to neighbours. At night the home takes power from the grid or from a battery. Slide the clouds and see!|用不完的电可以送给邻居。晚上家里改用电网或电池。拖动云量试试！', cam: [1, 8, 20], at: [0, 2.4, 0], r: [['Output now|现在出力', function (P) { return Math.round(100 - P.cloud * 80) + '% (illustration)|' + Math.round(100 - P.cloud * 80) + '%（示意）'; }], ['At night|夜晚', '0%']] }
    ],
    micro: {
      pv: {
        n: 'Inside a solar cell|太阳能电池内部', c: 'A photon hits a silicon atom and frees an electron, leaving a "hole". The junction sends electrons up to the metal lines and holes down.|光子撞上硅原子，放出一个电子，留下“空穴”。交界面把电子往上送到金属线，空穴往下。', cam: [0, 2, 15], at: [0, 0, 0],
        build: function (K) {
          K.box(9, 1.9, 2.4, '#3b6fc4', [0, 1.05, -0.3], { o: 0.22 });
          K.box(9, 1.9, 2.4, '#c9713a', [0, -0.95, -0.3], { o: 0.22 });
          for (var i = 0; i < 6; i++) for (var j = 0; j < 3; j++) K.ball(0.27, '#8b93a5', [-3.75 + i * 1.5, -1.4 + j * 1.45, -0.8], { metal: 0.5 });
          for (var m = 0; m < 4; m++) K.box(0.22, 0.2, 2.5, '#dfe6ee', [-3 + m * 2, 2.12, -0.3], { metal: 0.8 });
          K.box(9, 0.2, 2.5, '#b9c2ce', [0, -2.05, -0.3], { metal: 0.8 });
          for (var k = 0; k < 6; k++) (function (k) {
            var ph = K.ball(0.2, '#ffe23c', [0, 0, 0], { e: 1 });
            var el = K.ball(0.19, '#3fb6ff', [0, 0, 0], { e: 0.9 });
            var ho = K.torus(0.16, 0.05, '#ff6a4a', [0, 0, 0], { e: 0.9 });
            K.on(function (c) {
              var u = frac(c.t * 0.22 + k / 6), x = -3.6 + k * 1.45;
              ph.visible = u < 0.35;
              ph.position.set(x - 2 + u / 0.35 * 2, 5 - u / 0.35 * 4.9, 0.6);
              el.visible = ho.visible = u >= 0.35;
              var v = (u - 0.35) / 0.65;
              el.position.set(x + v * 0.6, 0.1 + v * 2.1, 0.6);
              ho.position.set(x - v * 0.4, 0.1 - v * 2, 0.6);
            });
          })(k);
          var loop = [[3.6, 2.15, 0.9], [5.4, 2.1, 0.9], [5.4, -2.05, 0.9], [3.6, -2.05, 0.9]];
          K.tube(loop, 0.05, '#48515e', { sharp: true });
          K.flow(loop, 14, '#3fb6ff', 0.14, 0.2, { sharp: true });
          K.ball(0.45, '#ffe27a', [5.4, 0, 0.9], { e: 1 });
          K.label([-4.3, 4.2, 0], 'photons (light)|光子');
          K.label([-4.6, 1.3, 1], 'n-type silicon|N 型硅');
          K.label([-4.6, -1.1, 1], 'p-type silicon|P 型硅');
          K.label([5.4, 0.9, 1], 'circuit lights a lamp|电路点亮灯');
        }
      }
    },
    facts: [
      'Silicon is made from sand and quartz.|硅是从沙子和石英里提炼的。',
      'Malaysia sits near the equator, so it gets sunshine all year, though clouds and rain cut the output.|马来西亚靠近赤道，全年有阳光，只是云雨会让发电变少。',
      'Satellites have been powered by solar cells since 1958.|人造卫星从 1958 年起就用太阳能电池。'
    ],
    quiz: [
      ['What does the inverter do?|逆变器做什么？', ['Turns DC into AC|直流变交流', 'Makes sunlight|制造阳光', 'Stores rain|储存雨水'], 0],
      ['Do panels work at night?|太阳能板晚上能发电吗？', ['No|不能', 'Yes, fully|能，全力发电', 'Only on Fridays|只有星期五'], 0],
      ['What do photons knock loose?|光子撞出了什么？', ['Electrons|电子', 'Screws|螺丝', 'Raindrops|雨滴'], 0]
    ]
  });

  /* ================= HYDRO ================= */
  W.topic({
    id: 'hydro', cat: 'gen', e: '💧', n: 'Hydro power|水力发电', t: 'Dams and rivers spin turbines|水坝和河流推动水轮机',
    sky: 'day', thumb: { s: 2, k: 1 },
    params: [{ k: 'gate', n: 'Gate opening|闸门开度', min: 0, max: 1, step: 0.1, val: 0.8 }],
    build: function (K, P) {
      X.ground(K, 24, 8, [0, -0.2, 0]);
      K.terrain(24, 3, function (x, z) { return Math.max(0, 1.5 - z) * (1.5 + Math.sin(x * 0.6) + Math.sin(x * 1.7) * 0.4); }, function (x, y) { return y > 4 ? '#8b7d6b' : '#3f8547'; }).position.z = -4.2;
      for (var i = 0; i < 26; i++) K.pine([-11 + rnd(i) * 22, 0, -3.2 + rnd(i + 2) * 0.8], 0.7 + rnd(i) * 0.5);
      K.box(7.4, 3.6, 4.6, '#2f8ac9', [-6.6, 1.8, 0], { o: 0.34, cast: false });
      K.water(7.4, 4.6, [-6.6, 3.62, 0], '#3a9fdc', { amp: 0.05 });
      var dam = K.group();
      var sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(2.6, 0); sh.lineTo(0.85, 4.3); sh.lineTo(0, 4.3); sh.closePath();
      var dm = K.mesh(new T.ExtrudeGeometry(sh, { depth: 5, bevelEnabled: false }), '#bfc4ca', [-2.9, 0, -2.5], { p: dam, shell: true });
      var gate = K.box(0.14, 0.7, 0.9, '#d6453d', [-2.98, 1.9, 1.4]);
      K.on(function () { gate.position.y = 1.9 + P.gate * 0.8; });
      var pipe = [[-3, 1.9, 1.4], [-2, 1.75, 1.6], [-0.2, 0.85, 2], [1.2, 0.55, 2.3], [2.1, 0.5, 2.3]];
      K.tube(pipe, 0.34, '#8b97a5', { shell: true, o: 0.55 });
      K.flow(pipe, 46, '#3fb6ff', 0.1, 0.5, { jit: 0.3, when: function (c) { return P.gate > 0.01 && c.s >= 1; } });
      /* turbine lies flat under the generator */
      var wheel = K.group([2.6, 0.5, 2.3]);
      for (var b = 0; b < 12; b++) {
        var a = b / 12 * Math.PI * 2;
        K.box(0.09, 0.34, 0.5, '#d98324', [Math.cos(a) * 0.47, 0, Math.sin(a) * 0.47], { p: wheel, ry: -a + 0.9, metal: 0.4 });
      }
      K.cyl(0.28, 0.28, 0.4, '#48515e', [0, 0, 0], { p: wheel });
      K.cyl(0.85, 0.85, 0.6, '#9aa4b2', [2.6, 0.5, 2.3], { open: true, shell: true, o: 0.35 });
      K.cyl(0.11, 0.11, 2, '#8b97a5', [2.6, 1.5, 2.3], { metal: 0.7 });
      var gen = K.generator([2.6, 2.75, 2.3], 0.9);
      gen.g.rotation.z = Math.PI / 2;
      K.box(2.8, 3.8, 2.2, '#d8d0c2', [2.6, 1.9, 2.3], { shell: true, o: 0.2 });
      var ang = 0;
      K.on(function (c) { ang += c.dt * P.gate * (c.s >= 2 ? 6 : 0); wheel.rotation.y = -ang; gen.spin(ang); });
      var race = [[2.6, 0.3, 2.3], [4, 0.05, 2.3], [7, 0.04, 2.3], [11.8, 0.03, 2.3]];
      K.water(8.6, 2.2, [7.6, 0.02, 2.3], '#3a9fdc', { amp: 0.04 });
      K.flow(race, 20, '#e6f7ff', 0.07, 0.25, { when: function (c) { return P.gate > 0.01 && c.s >= 4; } });
      X.sendOut(K, [2.6, 3.5, 2.3], [5.4, 0], { dx: 3, when: function (c) { return P.gate > 0.01 && c.s >= 3; } });
      var rain = K.cloud([-7, 7, -1], 2.4, 0.7, 1.4, 36, '#c4cede', { flat: true, size: 1.4 });
      K.dots(220, '#2b8fe6', 0.12, function (i, v, c) { if (c.s !== 0) return false; var u = frac(c.t * 0.9 + rnd(i)); v.set(-9 + rnd(i + 1) * 4, 6.6 - u * 3, -2 + rnd(i + 2) * 2.4); });
      K.show(rain, 0, 0);
      K.label([-7, 4.4, 1], 'reservoir stores energy|水库存着能量', { s: [0, 0] });
      K.label([-2.6, 4.9, 0], 'dam|水坝', { s: [0, 1] });
      K.label([-1, 1.9, 2], 'penstock pipe|压力钢管', { s: [1, 1] });
      K.label([3.5, 0.5, 3], 'water turbine|水轮机', { s: [2, 2] });
      K.label([3.6, 3.2, 2.3], 'generator|发电机', { s: [3, 3] });
      K.label([8, 0.5, 3], 'river carries on|河水继续流', { s: [4, 4] });
    },
    stages: [
      { n: 'Water stored up high|高处蓄水', c: 'Rain fills the lake behind the dam. Water held high is stored energy, like a stretched rubber band.|雨水蓄在大坝后面。高处的水就是储存的能量，像拉长的橡皮筋。', cam: [-8, 8, 19], at: [-3.6, 3, 0], r: [['Stored as|能量形式', 'height|高度（势能）']] },
      { n: 'Water drops|水往下冲', c: 'Open the gate and water races down a steep pipe, gaining speed and force.|打开闸门，水顺着陡管冲下，越来越快、越有力。', cam: [-1, 4, 12], at: [-0.8, 1.8, 1], r: [['Gate|闸门', function (P) { return Math.round(P.gate * 100) + '%'; }]] },
      { n: 'Turbine spins|水轮机转动', c: 'The rushing water pushes curved blades and spins a heavy shaft.|急流推动弯弯的叶片，带动沉重的主轴旋转。', cam: [6, 3.4, 8], at: [2.4, 1, 2.2], r: [['Turbine type|常见类型', 'Francis, Pelton, Kaplan|混流、冲击、轴流']] },
      { n: 'Generator makes power|发电机发电', c: 'The shaft turns magnets inside coils. A transformer sends the electricity out on power lines.|主轴带动磁铁在线圈里转。电经变压器升压后送上电线。', cam: [8, 5, 11], at: [4, 2.2, 1], micro: 'coil', r: [['Power now|现在出力', function (P) { return Math.round(P.gate * 100) + '% (illustration)|' + Math.round(P.gate * 100) + '%（示意）'; }]] },
      { n: 'River flows on|河水继续流', c: 'The water is not used up. It flows on down the river. Small "run-of-river" plants work without a big dam.|水没有被用掉，继续顺河而下。小型“径流式”电站不需要大水坝。', cam: [2, 9, 20], at: [0.5, 1.5, 0], r: [['In Malaysia|马来西亚', 'Bakun & Murum, Sarawak|砂拉越巴贡、姆伦']] }
    ],
    micro: { coil: M.coil },
    facts: [
      renew + '. Hydro can be switched up within minutes, which helps when everyone turns things on.|水电是可再生能源，几分钟内就能加大出力，用电高峰很管用。',
      'Big reservoirs can flood forests and move villages, so dams need careful planning.|大水库可能淹没森林、迫使村庄搬迁，建坝要很谨慎。',
      'Water wheels ground grain for people thousands of years ago.|几千年前人们就用水车磨谷物。'
    ],
    quiz: [
      ['What spins the turbine?|什么推动水轮机？', ['Falling water|落下的水', 'Burning wood|烧柴', 'Sound|声音'], 0],
      ['Is the water used up?|水会被用光吗？', ['No, it flows on|不会，继续流', 'Yes, it turns into wire|会，变成电线', 'Yes, it vanishes|会，消失了'], 0],
      ['Where is the energy stored?|能量存在哪里？', ['In water held up high|高处的水里', 'In the dam paint|大坝油漆里', 'In the fish|鱼身上'], 0]
    ]
  });

  /* ================= WIND TURBINE ================= */
  W.topic({
    id: 'turbine', cat: 'gen', e: '🎡', n: 'Wind turbines|风力发电机', t: 'Catching moving air|抓住流动的空气',
    sky: 'day', thumb: { s: 1, k: 0.9 },
    params: [{ k: 'v', n: 'Wind speed (m/s)|风速（米/秒）', min: 0, max: 28, step: 1, val: 10 }],
    build: function (K, P) {
      X.ground(K, 12, 10, [3.2, 0, 0]);
      K.water(10, 10, [-7.8, -0.05, 0], '#2a86cf', { amp: 0.1 });
      var rot = [];
      function mill(x, z, s, big) {
        var g = K.group([x, 0, z]);
        g.scale.setScalar(s);
        K.cyl(0.16, 0.34, 6, '#eef1f4', [0, 3, 0], { p: g });
        K.box(0.7, 0.66, 1.7, '#dfe4ea', [0, 6.2, -0.25], big ? { p: g, shell: true, o: 0.34 } : { p: g, shell: true });
        var hub = K.group([0, 6.2, 0.75], { p: g });
        K.blades(3, 3.1, 0.3, '#f7f9fb', [0, 0, 0], { p: hub });
        K.cone(0.26, 0.5, '#d6453d', [0, 0, 0.3], { p: hub, rx: Math.PI / 2 });
        rot.push(hub);
        if (big) {
          K.cyl(0.11, 0.11, 0.7, '#8b97a5', [0, 6.2, 0.35], { p: g, rx: Math.PI / 2 });
          var gear = K.group([0, 6.2, -0.1], { p: g });
          K.cyl(0.26, 0.26, 0.18, '#d98324', [0, 0, 0], { p: gear, rx: Math.PI / 2, seg: 10 });
          rot.push(gear);
          K.cyl(0.24, 0.24, 0.55, '#3f9a72', [0, 6.2, -0.62], { p: g, rx: Math.PI / 2 });
          K.coil([0, 6.2, -0.62], 0.27, 0.45, 5, 'z', '#d9822b', 0.025, { p: g });
        }
        return g;
      }
      mill(0.4, 0, 1, true);
      mill(5.6, -3, 0.72); mill(-7.2, -2, 0.7); mill(-10.4, 1.5, 0.62);
      var ang = 0;
      var out = function (v) { return v < 3 || v > 25 ? 0 : v >= 12 ? 1 : Math.pow((v - 3) / 9, 1.6); };
      K.on(function (c) {
        var sp = P.v < 3 || P.v > 25 ? 0.05 : 0.4 + Math.min(P.v, 12) * 0.2;
        ang += c.dt * sp;
        rot.forEach(function (r) { r.rotation.z = -ang * (r.children.length === 1 ? 4 : 1); });
      });
      K.dots(160, '#ffffff', 0.17, function (i, v, c) {
        if (i > 20 + P.v * 6) return false;
        var u = frac(c.t * (0.04 + P.v * 0.016) + rnd(i));
        v.set((rnd(i + 1) - 0.5) * 11, 2 + rnd(i + 2) * 8, 8 - u * 16);
      });
      X.transformer(K, [2.3, 0, 1.6], 0.8);
      var line = [[0.4, 6.1, -0.6], [0.45, 3, 0.45], [0.55, 0.3, 0.6], [2.3, 0.9, 1.6]];
      K.tube(line, 0.035, '#333d4a');
      var making = function (c) { return c.s >= 3 && out(P.v) > 0; };
      K.flow(line, 14, '#ffd21f', 0.09, 0.3, { when: making });
      var py = K.pylon([6.8, 0, 1.6], 3);
      K.wire([2.3, 1.1, 1.6], py[1], 0.25);
      K.flow([[2.3, 1.1, 1.6], [4.5, 1.9, 1.6], py[1]], 7, '#ffd21f', 0.09, 0.4, { when: making });
      K.label([0.4, 9.6, 0.7], 'blades|叶片', { s: [1, 1] });
      K.label([0.4, 6.9, -0.6], 'nacelle: gears and generator|机舱：齿轮和发电机', { s: [2, 3] });
      K.label([-7.2, 5.6, -2], 'offshore wind farm|海上风电场', { s: [4, 4] });
    },
    stages: [
      { n: 'Wind arrives|风来了', c: 'The Sun warms places unevenly and air moves. Wind is stronger high up and out at sea, so towers are tall.|太阳晒得不均匀，空气就流动。高处和海上的风更大，所以塔要高。', cam: [9, 6, 19], at: [0, 4.4, 0], r: [['Wind|风速', function (P) { return P.v + ' m/s|' + P.v + ' 米/秒'; }]] },
      { n: 'Blades turn|叶片转动', c: 'Each blade is shaped like an aeroplane wing. Air flowing round it creates a pull that swings it round.|叶片形状像机翼，空气流过产生“升力”，把它拉着转。', cam: [5, 7, 12], at: [0.4, 6.2, 0], r: [['Big blade|大型叶片', '60–100 m long|长 60–100 米']] },
      { n: 'Gears speed up|齿轮加速', c: 'Press X-ray. The blades turn slowly; a gearbox makes the generator spin many times faster.|打开透视看看。叶片转得慢，齿轮箱让发电机快上很多倍。', cam: [6.5, 7, 1.5], at: [0.4, 6.2, -0.1], micro: 'coil', r: [['Blades|叶片', 'about 5–20 turns a minute|每分钟约 5–20 圈'], ['Generator|发电机', 'up to about 1500|可达约 1500 圈']] },
      { n: 'Power goes down the tower|电顺塔而下', c: 'Cables run down inside the tower to a transformer, then out to the grid.|电缆在塔内往下走，经变压器送进电网。', cam: [8, 4, 11], at: [1.8, 2.4, 0.8], r: [['Output|出力', function (P) { var v = P.v; return v < 3 ? 'too calm: 0%|风太小：0%' : v > 25 ? 'storm: stopped for safety|风暴：停机保护' : Math.round(v >= 12 ? 100 : Math.pow((v - 3) / 9, 1.6) * 100) + '% (illustration)|' + Math.round(v >= 12 ? 100 : Math.pow((v - 3) / 9, 1.6) * 100) + '%（示意）'; }]] },
      { n: 'Wind farms|风电场', c: 'Turbines are grouped on hills or at sea. Try the slider: no wind means no power, and in a gale they stop to protect themselves.|风机成群建在山上或海上。拖拖滑杆：没风就没电，狂风时会停机自保。', cam: [-2, 9, 26], at: [-2, 3.4, 0], r: [['Wind|风速', function (P) { return P.v + ' m/s|' + P.v + ' 米/秒'; }]] }
    ],
    micro: { coil: M.coil },
    facts: [
      'Double the wind speed gives about eight times the power in the air.|风速翻一倍，风里的能量大约变成八倍。',
      'Malaysia has mostly gentle winds, so big wind farms are rare there.|马来西亚的风大多很温和，所以大型风电场很少。',
      'The longest blades are longer than a football pitch is wide.|最长的叶片比足球场还宽。'
    ],
    quiz: [
      ['What happens in a very strong storm?|大风暴时风机会怎样？', ['It stops for safety|停机保护', 'It flies away|飞走', 'It goes backwards in time|时光倒流'], 0],
      ['Why are towers tall?|为什么塔很高？', ['Stronger wind up high|高处风更大', 'To touch clouds|为了摸到云', 'To look pretty|为了好看'], 0],
      ['What is wind?|风是什么？', ['Moving air|流动的空气', 'Moving trees|移动的树', 'Cold light|冷的光'], 0]
    ]
  });

  /* ================= SEA: TIDE AND WAVE ================= */
  W.topic({
    id: 'tide', cat: 'gen', e: '🌊', n: 'Tide and wave power|潮汐能与波浪能', t: 'Electricity from the moving sea|从流动的大海取电',
    sky: 'day', thumb: { s: 2, k: 1 },
    build: function (K) {
      K.box(22, 0.8, 9, '#b89a6a', [0, -2.6, 0]);
      K.box(6, 3.4, 9, '#a88a62', [8, -0.6, 0]);
      K.box(6, 0.12, 9, '#86c264', [8, 1.15, 0]);
      var sea = K.water(16, 9, [-3, 0.4, 0], '#2a86cf', { amp: 0.12, o: 0.42, sx: 60 });
      var tide = function (c) { return Math.sin(c.t * 0.5); };
      K.on(function (c) { sea.position.y = 0.4 + tide(c) * 0.45; });
      var moon = K.ball(0.8, '#e6e8ee', [0, 7, -4], { e: 0.35 });
      K.on(function (c) { moon.position.set(Math.cos(c.t * 0.5 + 1) * 6, 6 + Math.sin(c.t * 0.5 + 1) * 1.5, -4); });
      /* underwater turbine */
      K.cyl(0.16, 0.22, 1.5, '#d9a93a', [-1, -1.5, 1.2]);
      K.cyl(0.3, 0.3, 1.1, '#f0c53c', [-1, -0.75, 1.2], { rz: Math.PI / 2 });
      var fan = K.group([-1.65, -0.75, 1.2]);
      fan.rotation.y = -Math.PI / 2;
      var bl = K.blades(3, 1.05, 0.17, '#f7f9fb', [0, 0, 0], { p: fan });
      var ang = 0;
      K.on(function (c) { ang += c.dt * Math.cos(c.t * 0.5) * 4; bl.rotation.z = ang; });
      K.dots(160, '#bfe8ff', 0.12, function (i, v, c) {
        var d = Math.cos(c.t * 0.5);
        var u = frac(c.t * 0.0 + rnd(i) + Math.sin(c.t * 0.5) * 0.7);
        v.set(-8 + u * 12, -1.9 + rnd(i + 1) * 1.7, -1 + rnd(i + 2) * 4);
      });
      var cable = [[-1, -1, 1.2], [-0.6, -2.15, 1.3], [3, -2.15, 1.5], [5.2, -0.4, 1.5], [6.4, 1.4, 1.2]];
      K.tube(cable, 0.06, '#222c38');
      K.flow(cable, 16, '#ffd21f', 0.1, 0.22, { when: function (c) { return c.s >= 1; } });
      K.box(1.4, 1, 1.2, '#e9edf2', [7, 1.7, 1.2], { shell: true });
      X.transformer(K, [7, 1.2, -0.8], 0.8);
      /* wave buoys */
      for (var i = 0; i < 4; i++) (function (i) {
        var x = -7 + i * 2, z = -2.4;
        var buoy = K.group([x, 0, z]);
        K.cyl(0.5, 0.4, 0.45, '#e8694a', [0, 0, 0], { p: buoy });
        var rod = K.cyl(0.08, 0.08, 1.8, '#dfe6ee', [0, -1, 0], { p: buoy });
        K.cyl(0.24, 0.24, 1, '#48515e', [x, -1.7, z], { shell: true, o: 0.7 });
        K.on(function (c) { buoy.position.y = sea.position.y + Math.sin(c.t * 2 + i * 1.3) * 0.28; });
      })(i);
      /* barrage */
      var bar = K.group([3.6, 0, -2.6]);
      K.box(0.8, 3.4, 3.6, '#bfc4ca', [0, -0.5, 0], { p: bar, shell: true });
      var w2 = K.rotor(8, 0.12, 0.55, '#d98324', [3.6, -0.9, -2.6]);
      K.on(function (c) { w2.rotation.x += c.dt * Math.cos(c.t * 0.5) * 4; });
      K.label(moon, 'Moon pulls the sea|月亮拉动海水', { s: [0, 0] });
      K.label([-1, 0.6, 1.2], 'tidal turbine|潮流涡轮机', { s: [1, 1] });
      K.label([-4, 1.5, -2.4], 'wave buoys|波浪浮标', { s: [2, 2] });
      K.label([3.6, 1.8, -2.6], 'tidal barrage|潮汐堤坝', { s: [3, 3] });
    },
    stages: [
      { n: 'The Moon makes tides|月亮引起潮汐', c: 'The Moon’s gravity, with some help from the Sun, makes the sea rise and fall about twice a day.|月亮的引力（太阳也帮一点忙）让海水每天大约涨落两次。', cam: [-4, 5, 20], at: [-1, 1.6, 0], d: 11, r: [['High tides|涨潮', 'about 2 a day|每天约 2 次']] },
      { n: 'Under-water turbines|海底涡轮机', c: 'Flowing tides turn blades on the sea bed, much like a wind turbine. Water is heavy, so even slow currents push hard.|潮流推动海底的叶片，很像水下风车。水很重，慢慢流也很有劲。', cam: [-6, 1.6, 9], at: [-0.8, -0.8, 1], micro: 'coil', r: [['Water vs air|水比空气', 'about 800 times heavier|重约 800 倍']] },
      { n: 'Wave buoys|波浪浮标', c: 'Floats bob up and down on waves and drive a generator below.|浮标随波浪上下起伏，带动下面的发电装置。', cam: [-7, 2.6, 7], at: [-4, -0.6, -2], r: [['Status|现状', 'mostly still testing|多在试验阶段']] },
      { n: 'Tidal barrage|潮汐电站', c: 'A wall across a bay holds back the tide, then lets it rush through turbines.|海湾里筑一道堤，把潮水拦住，再让它冲过水轮机。', cam: [9, 4, 8], at: [3.4, -0.2, -2], r: [['Known example|著名例子', 'La Rance, France (1966)|法国朗斯电站（1966）']] }
    ],
    micro: { coil: M.coil },
    facts: [
      'Tides can be predicted years ahead, unlike wind or sunshine.|潮汐能提前好几年预测，不像风和阳光。',
      'Building barrages changes the mud flats where birds and fish feed.|筑潮汐堤坝会改变鸟类和鱼类觅食的滩涂。'
    ],
    quiz: [
      ['What mainly causes tides?|潮汐主要由什么引起？', ['The Moon’s gravity|月球引力', 'Fish swimming|鱼在游', 'Street lamps|路灯'], 0],
      ['Why are sea turbines powerful even in slow water?|海水流得慢为什么也很有力？', ['Water is heavy|水很重', 'Water is salty|水很咸', 'Fish help|鱼帮忙'], 0]
    ]
  });

  /* ================= GEOTHERMAL ================= */
  W.topic({
    id: 'geo', cat: 'gen', e: '🌋', n: 'Geothermal power|地热发电', t: 'Using the Earth’s own heat|利用地球自身的热',
    sky: 'day', thumb: { s: 1, k: 0.95 },
    build: function (K) {
      var layers = [['#9a7650', 0, -1.4], ['#7b7f88', -1.4, -3], ['#b0703c', -3, -4.4], ['#8a3a2a', -4.4, -5.4]];
      layers.forEach(function (l) { K.box(22, l[1] - l[2], 3.6, l[0], [0, (l[1] + l[2]) / 2, -1.6]); });
      K.box(22, 0.1, 3.6, '#86c264', [0, 0, -1.6]);
      K.box(22, 1, 0.3, '#ff6a1f', [0, -5.9, 0.1], { e: 0.8 });
      K.box(9, 1.3, 0.2, '#d98a3c', [0, -3.7, 0.25], { o: 0.85 });
      K.dots(150, '#7fd0ff', 0.14, function (i, v, c) { v.set(-4.3 + rnd(i) * 8.6 + Math.sin(c.t + i) * 0.1, -4.2 + rnd(i + 1) * 1, 0.45); });
      K.dots(90, '#ffb02e', 0.16, function (i, v, c) { var u = frac(c.t * 0.12 + rnd(i)); v.set(-9 + rnd(i + 3) * 18, -5.6 + u * 1.6, 0.4); });
      var up = [[2.4, -3.8, 0.5], [2.4, -1, 0.5], [2.4, 0.9, 0.5], [0.4, 1.3, 0.5], [-3.6, 1.3, 0.5]];
      var back = [[-0.6, 0.6, 0.5], [-4.6, 0.4, 0.5], [-4.6, -1, 0.5], [-4.6, -3.8, 0.5]];
      K.tube(up, 0.2, '#e07a4a', { sharp: true, shell: true, o: 0.7 });
      K.tube(back, 0.2, '#4f7fb5', { sharp: true, shell: true, o: 0.7 });
      K.flow(up, 34, '#fff2e0', 0.12, 0.14, { sharp: true, when: function (c) { return c.s >= 1; } });
      K.flow(back, 24, '#4fb4ff', 0.12, 0.14, { sharp: true, when: function (c) { return c.s >= 3; } });
      var train = X.powerTrain(K, [-3.8, 1.3, 0.5], 0.8, { speed: function (c) { return c.s >= 2 ? 1 : 0.05; } });
      K.box(4, 1.9, 1.6, '#d8d0c2', [-2.6, 1.15, 0.5], { shell: true, o: 0.2 });
      X.coolingTower(K, [-7.2, 0.05, -1], 0.8);
      X.sendOut(K, train.out, [4.4, -0.8], { dx: 3.4, when: function (c) { return c.s >= 2; } });
      for (var i = 0; i < 14; i++) K.tree([-10.4 + rnd(i) * 20, 0, -3 + rnd(i + 4) * 0.8], 0.6);
      K.label([0, -3.7, 0.6], 'hot rock holding water|含热水的热岩层', { s: [0, 0] });
      K.label([0, -5.9, 0.6], 'molten rock far below|深处的岩浆', { s: [0, 0] });
      K.label([2.4, -1.6, 0.8], 'hot well|生产井', { s: [1, 1] });
      K.label([-3.4, 2.5, 0.6], 'steam turbine|蒸汽涡轮', { s: [2, 2] });
      K.label([-4.6, -1.8, 0.8], 'water goes back down|回灌井', { s: [3, 3] });
    },
    stages: [
      { n: 'Hot inside|地下很热', c: 'Deep down the Earth is very hot. In some places rock and water near the surface are heated far above boiling.|地球深处非常热。有些地方，浅层的岩石和水被加热到远超沸点。', cam: [-3, 1, 21], at: [-0.6, -1.8, 0], r: [['Deeper|越往下', 'about +25–30 °C per km|每公里约升 25–30 °C']] },
      { n: 'Bring up the steam|引出蒸汽', c: 'Wells are drilled to the hot layer. Pressurised hot water rushes up and flashes into steam.|钻井打到热层，高压热水涌上来，瞬间变成蒸汽。', cam: [3, 0.6, 13], at: [1, -1.2, 0.3], micro: 'boil', r: [['Reservoir|热储温度', '150–300 °C or more|150–300 °C 以上']] },
      { n: 'Steam spins a turbine|蒸汽推动涡轮', c: 'The steam drives a turbine and generator, day and night, whatever the weather.|蒸汽推动涡轮和发电机，不分昼夜、不看天气。', cam: [0, 4, 11], at: [-1.6, 1.3, 0.4], r: [['Runs|运行', '24 hours a day|全天 24 小时']] },
      { n: 'Water goes back|水送回地下', c: 'The cooled water is pumped back underground to be heated again.|冷却后的水打回地下，再次被加热。', cam: [-8, 1.6, 14], at: [-3, -1, 0.3], r: [['Big users|主要国家', 'Iceland, Indonesia, Philippines, Kenya|冰岛、印尼、菲律宾、肯尼亚']] }
    ],
    micro: { boil: M.boil },
    facts: [
      'The first geothermal power was made at Larderello in Italy in 1904.|世界第一次地热发电是 1904 年在意大利拉德瑞罗。',
      'Indonesia has many volcanoes and a lot of geothermal power.|印尼火山多，地热发电很多。'
    ],
    quiz: [
      ['Where does the heat come from?|热从哪里来？', ['Inside the Earth|地球内部', 'A giant kettle|大水壶', 'The sea surface|海面'], 0],
      ['What happens to the cooled water?|冷却的水去哪里？', ['Pumped back underground|打回地下', 'Sent to space|送上太空', 'Turned into coal|变成煤'], 0]
    ]
  });
})();
