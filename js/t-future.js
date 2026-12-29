/* Sun mirrors, energy stores, hydrogen and fusion. */
(function () {
  var T = window.THREE, W = window.W360, X = W.X, M = W.M, rnd = W.rnd, frac = W.frac;

  /* ================= MIRROR TOWER ================= */
  W.topic({
    id: 'csp', cat: 'gen', e: '🪞', n: 'Solar mirror tower|太阳能塔热发电', t: 'Hundreds of mirrors boil water|上百面镜子聚光烧水',
    sky: 'day', thumb: { s: 1, k: 0.95 },
    build: function (K) {
      X.ground(K, 24, 14, [0, 0, 0], { top: '#e2c98f', soil: '#c2a06a' });
      K.sun([-9, 9, -5], 0.9);
      K.cyl(0.3, 0.6, 6, '#e3ded3', [0, 3, 0]);
      var rec = K.cyl(0.65, 0.65, 1.1, '#3a3f48', [0, 6.4, 0], { own: true });
      var mirrors = [];
      [3, 4.6, 6.2].forEach(function (r, ring) {
        var n = 10 + ring * 5;
        for (var i = 0; i < n; i++) {
          var a = i / n * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r * 0.85;
          if (x > 3.4 && z > -1.5 && z < 3) continue;
          K.cyl(0.04, 0.04, 0.5, '#8b97a5', [x, 0.25, z]);
          var m = K.box(0.72, 0.05, 0.5, '#bfe4ff', [x, 0.55, z], { metal: 0.3, rough: 0.12, e: 0.35 });
          m.lookAt(0, 4, 0); m.rotateX(Math.PI / 2);
          mirrors.push([x, 0.6, z]);
        }
      });
      K.dots(360, '#ffd93c', 0.13, function (i, v, c) {
        if (c.s < 1) return false;
        var m = mirrors[i % mirrors.length], u = frac(c.t * 0.5 + rnd(i));
        v.set(m[0] * (1 - u), m[1] + (6.4 - m[1]) * u, m[2] * (1 - u));
      });
      K.on(function (c) { rec.material.emissive.set('#ff9a1f'); rec.material.emissiveIntensity = c.s >= 1 ? 0.9 + Math.sin(c.t * 6) * 0.15 : 0; });
      K.cyl(0.9, 0.9, 1.5, '#e07a4a', [5.2, 0.8, 1.6], { shell: true, o: 0.7 });
      K.cyl(0.9, 0.9, 1.5, '#4f7fb5', [5.2, 0.8, -0.6], { shell: true, o: 0.7 });
      var hot = [[0.5, 6.4, 0], [1.2, 3, 0.4], [3.4, 1.2, 1.4], [5.2, 1.6, 1.6]];
      K.tube(hot, 0.11, '#e07a4a', { shell: true });
      K.flow(hot, 18, '#ffd0a0', 0.1, 0.25, { when: function (c) { return c.s >= 2; } });
      var train = X.powerTrain(K, [6.6, 1.1, 1.6], 0.7, { speed: function (c) { return c.s >= 3 ? 1 : 0.04; } });
      var st = [[5.2, 1.6, 1.6], [5.9, 2, 1.6], [6.7, 1.3, 1.6]];
      K.tube(st, 0.1, '#dfe6ee'); K.flow(st, 8, '#ffffff', 0.09, 0.4, { when: function (c) { return c.s >= 3; } });
      var out = [train.out, [9, 2.6, 0.8], [10.4, 2.4, -0.6]];
      K.tube(out, 0.035, '#333d4a'); K.flow(out, 8, '#ffd21f', 0.09, 0.4, { when: function (c) { return c.s >= 3; } });
      X.pole(K, [10.4, 0, -0.6], 2.5);
      K.label([-4.6, 1.3, 2], 'mirrors track the Sun|镜子跟着太阳转', { s: [0, 1] });
      K.label([0, 7.6, 0], 'receiver glows|吸热器发热', { s: [1, 2] });
      K.label([5.2, 2.2, -0.6], 'cool tank|冷罐', { s: [2, 2] });
      K.label([5.2, 2.6, 1.8], 'hot salt tank|热盐罐', { s: [2, 2] });
    },
    stages: [
      { n: 'Mirrors aim|镜子对准', c: 'Flat mirrors turn slowly all day to bounce sunlight onto one spot.|平面镜整天慢慢转，把阳光反射到同一个点。', cam: [-9, 9, 17], at: [0, 2.6, 0], r: [['Best in|适合', 'sunny deserts|晴朗的沙漠']] },
      { n: 'Super hot spot|超高温焦点', c: 'All that light makes the top of the tower fiercely hot.|这么多阳光集中起来，塔顶变得滚烫。', cam: [-6, 8, 9], at: [0, 5, 0], r: [['Receiver|吸热器', 'over 500 °C|超过 500 °C']] },
      { n: 'Store the heat|把热存起来', c: 'Melted salt carries the heat into an insulated tank. It stays hot for hours, even after sunset.|熔化的盐把热带进保温罐，日落后还能热好几个小时。', cam: [10, 5, 9], at: [3.6, 2.2, 0.6], r: [['Stored|可储热', 'several hours|数小时']] },
      { n: 'Steam at night|夜里也发电', c: 'The hot salt boils water, and the steam spins a turbine.|热盐把水烧成蒸汽，推动涡轮。', cam: [11, 4, 9], at: [6, 1.6, 1], micro: 'boil', r: [['Advantage|优点', 'power after dark|天黑后也能发电']] }
    ],
    micro: { boil: M.boil },
    facts: ['Legend says Archimedes used mirrors against ships; engineers today use mirrors to make power.|传说阿基米德用镜子对付敌船，今天工程师用镜子发电。', 'Never look at the Sun or a reflected beam: it can damage your eyes.|绝不能直视太阳或反射的强光，会伤眼睛。'],
    quiz: [['What do the mirrors do?|镜子做什么？', ['Focus sunlight on the tower|把阳光聚到塔上', 'Make shade|遮阴', 'Show the time|报时'], 0], ['Why use melted salt?|为什么用熔盐？', ['It stores heat|能储存热量', 'To season food|给食物调味', 'To melt snow|融雪'], 0]]
  });

  /* ================= STORAGE ================= */
  W.topic({
    id: 'store', cat: 'power', e: '🔋', n: 'Storing electricity|电的储存', t: 'Giant batteries and pumped water|巨型电池与抽水蓄能',
    sky: 'day', thumb: { s: 0, k: 1 },
    params: [{ k: 'day', n: 'Day or night|白天还是晚上', min: 0, max: 1, step: 1, val: 0 }],
    build: function (K, P) {
      X.ground(K, 24, 10, [0, -0.1, 0]);
      K.box(5, 4.2, 4, '#9a7650', [-8.5, 2, -1]);
      K.box(5, 0.1, 4, '#86c264', [-8.5, 4.1, -1]);
      var up = K.box(3.4, 0.9, 2.8, '#2f8ac9', [-8.8, 4.55, -1], { o: 0.75 });
      var low = K.box(3.4, 0.9, 2.8, '#2f8ac9', [-3.4, 0.45, -0.6], { o: 0.75 });
      var pipe = [[-7.4, 4.3, 0.4], [-6.4, 3.8, 1.3], [-5.2, 1.2, 1.3], [-4.2, 0.6, 0.7]];
      K.tube(pipe, 0.24, '#8b97a5', { shell: true, o: 0.6 });
      var lvl = 0.5;
      K.on(function (c) {
        lvl += ((P.day ? 0.2 : 1) - lvl) * Math.min(1, c.dt * 0.5);
        up.scale.y = lvl; up.position.y = 4.1 + 0.45 * lvl;
        low.scale.y = 1.2 - lvl; low.position.y = 0.45 * (1.2 - lvl);
      });
      K.swarm(30, 0.11, '#6fd0ff', function (i, d, c) {
        var u = frac(c.t * 0.25 + i / 30);
        K.pumpPath.getPointAt(P.day ? u : 1 - u, d.position);
      }, { e: 0.8 });
      K.pumpPath = K.curve(pipe);
      var cont = [];
      for (var i = 0; i < 3; i++) {
        var z = -2 + i * 1.6;
        K.box(3, 1.2, 1, '#e9edf2', [2.4, 0.65, z], { shell: true });
        for (var j = 0; j < 8; j++) cont.push(K.box(0.24, 0.9, 0.7, '#35b56a', [1.18 + j * 0.35, 0.6, z], { own: true, e: 0.6 }));
      }
      var charge = 0.3;
      K.on(function (c) {
        charge += ((P.day ? 0.15 : 1) - charge) * Math.min(1, c.dt * 0.35);
        cont.forEach(function (b, i) { var on = (i % 8) / 8 < charge; b.material.color.set(on ? '#35b56a' : '#8b97a5'); b.material.emissive.copy(b.material.color); b.material.emissiveIntensity = on ? 0.6 : 0.05; });
        K.dim = P.day ? 0.5 : 0;
      });
      for (var h = 0; h < 2; h++) {
        K.house([7.4 + h * 2.4, 0, -0.5], { w: 1.6, h: 1, d: 1.3 });
      }
      var win = K.group();
      [6.9, 7.9, 9.3, 10.3].forEach(function (x) { K.box(0.3, 0.3, 0.03, '#ffe27a', [x, 0.9, 0.22], { p: win, e: 1 }); });
      K.on(function () { win.visible = !!P.day; });
      var sun = K.sun([0, 7.5, -4], 0.9);
      var moon = K.ball(0.7, '#e9edf2', [0, 7.5, -4], { e: 0.6 });
      K.on(function () { sun.visible = !P.day; moon.visible = !!P.day; });
      X.transformer(K, [-0.6, 0, 1.8], 0.8);
      function link(a) {
        K.tube(a, 0.035, '#333d4a');
        K.swarm(9, 0.09, '#ffd21f', function (i, d, c) {
          var u = frac(c.t * 0.35 + i / 9);
          a.cv.getPointAt(P.day ? u : 1 - u, d.position);
        }, { e: 0.9 });
        a.cv = K.curve(a);
      }
      link([[-4, 0.8, 1], [-2.4, 1.6, 1.8], [-0.6, 1, 1.8]]);
      link([[2.4, 1.3, 1.2], [1, 1.9, 1.8], [-0.6, 1, 1.8]]);
      var toHome = [[-0.6, 1, 1.8], [3, 2.6, 2.6], [6.8, 1.3, 0.3]];
      K.tube(toHome, 0.035, '#333d4a');
      K.flow(toHome, 14, '#ffd21f', 0.09, 0.3);
      K.label([-8.8, 5.8, -1], 'upper lake|上水库', { s: [0, 1] });
      K.label([-3.4, 1.7, -0.6], 'lower lake|下水库', { s: [0, 1] });
      K.label([2.4, 1.9, -2], 'battery containers|电池集装箱', { s: [0, 2] });
    },
    stages: [
      { n: 'Save the spare|存下多余的电', c: 'When there is plenty of power, pumps push water uphill and batteries charge. Set the slider to day.|电很充足时，水泵把水抽上山，电池也充电。把滑杆拨到白天。', cam: [-3, 8, 20], at: [-0.6, 2, 0], d: 11, r: [['Mode|模式', function (P) { return P.day ? 'giving back|放电' : 'storing|储能'; }]] },
      { n: 'Water as a battery|用水当电池', c: 'When power is needed, the water falls back through turbines. Set the slider to night and watch the flow reverse.|需要电时，水流回山下推动水轮机。把滑杆拨到晚上，看水流反向。', cam: [-10, 6, 13], at: [-6, 2.4, 0], r: [['Round trip|一来一回', 'about 70–85% returned|约拿回 70–85%']] },
      { n: 'Giant batteries|巨型电池', c: 'Containers full of battery cells answer in less than a second to keep the grid steady.|装满电芯的集装箱能在不到一秒内响应，稳住电网。', cam: [5, 4.6, 8], at: [2.2, 0.8, -0.4], micro: 'ions', r: [['Responds|响应', 'under 1 second|不到 1 秒']] }
    ],
    micro: {
      ions: {
        n: 'Inside a battery cell|电芯内部', c: 'Charging pushes lithium ions into the graphite side. Using the battery lets them swim back while electrons travel through your device.|充电时锂离子被推进石墨一侧。放电时它们游回去，电子则经过电器。', cam: [0, 1.5, 15], at: [0, 0.4, 0],
        build: function (K, P) {
          for (var i = 0; i < 5; i++) K.box(0.14, 4.4, 2, '#454c58', [-4.4 + i * 0.55, 0, -0.2]);
          for (var j = 0; j < 5; j++) K.box(0.3, 4.4, 2, '#c9713a', [2.2 + j * 0.55, 0, -0.2], { o: 0.85 });
          K.box(0.1, 4.6, 2.2, '#eef7ff', [0, 0, -0.2], { o: 0.35 });
          var pos = 0.2;
          K.on(function (c) { pos += ((P.day ? 0 : 1) - pos) * Math.min(1, c.dt * 0.6); });
          K.swarm(26, 0.22, '#e05a9c', function (i, d, c) {
            var k = W.clamp(pos * 1.6 - rnd(i) * 0.6);
            d.position.set((3.3 - rnd(i + 1) * 0.6) * (1 - k) + (-3.3 + rnd(i + 2) * 0.6) * k + Math.sin(c.t * 4 + i) * 0.12, -1.9 + (i % 13) * 0.31 + Math.cos(c.t * 3 + i) * 0.1, 0.6 + (i > 12 ? 0.4 : 0));
          }, { e: 0.6 });
          var wire = [[-3.3, 2.2, 0], [-3.3, 3.6, 0], [3.3, 3.6, 0], [3.3, 2.2, 0]];
          K.tube(wire, 0.06, '#48515e', { sharp: true });
          var cv = K.curve(wire, true);
          K.swarm(12, 0.16, '#3fb6ff', function (i, d, c) { var u = frac(c.t * 0.2 + i / 12); cv.getPointAt(P.day ? u : 1 - u, d.position); }, { e: 0.8 });
          K.label([-3.4, -2.9, 0], 'graphite (−)|石墨（负极）');
          K.label([3.4, -2.9, 0], 'metal oxide (+)|金属氧化物（正极）');
          K.label([0, -2.9, 0], 'separator|隔膜');
          K.label([0, 4.3, 0], 'electrons take the wire|电子走导线');
        }
      }
    },
    facts: ['Most of the world’s stored grid energy sits in pumped-water lakes.|全世界电网储能大多靠抽水蓄能水库。', 'Old batteries should go to recycling, never into the bin or a fire.|旧电池要回收，别丢垃圾桶或火里。'],
    quiz: [['How does pumped storage save energy?|抽水蓄能怎样存能量？', ['By lifting water uphill|把水抽到高处', 'By freezing it|把水冻住', 'By painting it|给水上色'], 0], ['Why store electricity?|为什么要存电？', ['Sun and wind are not always there|阳光和风不是一直有', 'It goes bad|电会变质', 'To make it heavier|让电变重'], 0]]
  });

  /* ================= HYDROGEN ================= */
  W.topic({
    id: 'hydrogen', cat: 'gen', e: '🫧', n: 'Hydrogen fuel cell|氢燃料电池', t: 'Power with water as the leftover|发电后只留下水',
    sky: 'day', thumb: { s: 2, k: 1 },
    build: function (K) {
      X.ground(K, 22, 9, [0, -0.05, 0]);
      for (var i = 0; i < 3; i++) K.box(1.4, 0.06, 0.9, '#20407c', [-8, 0.7, -2 + i * 1.6], { rx: 0.45, metal: 0.45, rough: 0.25 });
      K.box(2, 1.7, 1.4, '#9fd0ee', [-4.8, 0.9, 0], { o: 0.3, shell: true });
      [-5.3, -4.3].forEach(function (x) { K.box(0.12, 1.3, 0.9, '#8b97a5', [x, 0.9, 0], { metal: 0.6 }); });
      K.dots(90, '#ffffff', 0.13, function (i, v, c) { var u = frac(c.t * 0.4 + rnd(i)); var h = i % 3 !== 0; v.set((h ? -5.2 : -4.4) + (rnd(i + 1) - 0.5) * 0.3, 0.3 + u * 1.3, (rnd(i + 2) - 0.5) * 0.8); });
      var el = [[-7.5, 0.7, 0], [-6.4, 1.8, 0.4], [-5.3, 1.6, 0]];
      K.tube(el, 0.04, '#333d4a'); K.flow(el, 10, '#ffd21f', 0.09, 0.4);
      K.cyl(0.6, 0.6, 2.2, '#e9edf2', [-1.4, 1.2, -0.4], { shell: true });
      K.dome(0.6, '#e9edf2', [-1.4, 2.3, -0.4], { shell: true });
      K.dots(60, '#7fd8ff', 0.14, function (i, v, c) { if (c.s < 1) return false; v.set(-1.4 + (rnd(i) - 0.5) * 0.8 + Math.sin(c.t + i) * 0.05, 0.4 + rnd(i + 1) * 1.8, -0.4 + (rnd(i + 2) - 0.5) * 0.8); });
      var h2 = [[-4.9, 1.8, 0], [-3.6, 2.6, -0.2], [-1.9, 2.2, -0.4]];
      K.tube(h2, 0.09, '#4fb4d8'); K.flow(h2, 12, '#e6fbff', 0.08, 0.3);
      var go = [[-0.9, 1.6, -0.4], [0.4, 2, 0], [2.2, 1.6, 0]];
      K.tube(go, 0.09, '#4fb4d8'); K.flow(go, 12, '#e6fbff', 0.08, 0.3, { when: function (c) { return c.s >= 2; } });
      for (var p = 0; p < 9; p++) K.box(0.1, 1.3, 1.2, p % 2 ? '#48515e' : '#c9ccd1', [2.3 + p * 0.17, 1, 0], { shell: true, metal: 0.4 });
      var out = [[3, 1.75, 0], [4.6, 2.8, 0], [6.4, 1.4, 0.4]];
      K.tube(out, 0.035, '#333d4a'); K.flow(out, 12, '#ffd21f', 0.09, 0.4, { when: function (c) { return c.s >= 3; } });
      K.dots(26, '#35a7ff', 0.12, function (i, v, c) { if (c.s < 3) return false; var u = frac(c.t * 0.8 + i / 26); v.set(3.1, 0.4 - u * 0.35, 0.7); });
      K.cyl(0.25, 0.2, 0.3, '#bfe6ff', [3.1, 0.15, 0.7], { o: 0.5 });
      /* bus */
      K.box(3.4, 1.4, 1.4, '#2f8f5b', [7.6, 1.1, 0.6], { shell: true, o: 0.75 });
      for (var w = 0; w < 4; w++) K.box(0.55, 0.45, 0.04, '#bfe6ff', [6.45 + w * 0.75, 1.4, 1.32], { e: 0.2 });
      [6.4, 8.8].forEach(function (x) { K.cyl(0.35, 0.35, 1.6, '#222c38', [x, 0.35, 0.6], { rx: Math.PI / 2 }); });
      K.label([-4.8, 2.6, 0], 'electrolyser splits water|电解槽分解水', { s: [0, 0] });
      K.label([-1.4, 3.4, -0.4], 'hydrogen tank|储氢罐', { s: [1, 1] });
      K.label([3, 2.5, 0], 'fuel cell stack|燃料电池堆', { s: [2, 3] });
      K.label([7.6, 2.4, 0.6], 'hydrogen bus|氢能巴士', { s: [3, 3] });
    },
    stages: [
      { n: 'Split water|电解水', c: 'Electricity splits water into hydrogen and oxygen. If the electricity is from sun or water, it is called green hydrogen.|用电把水分成氢和氧。如果电来自太阳或水力，叫“绿氢”。', cam: [-9, 4.4, 10], at: [-5.6, 1.2, 0], r: [['Makes|产生', '2 parts hydrogen, 1 oxygen|2 份氢、1 份氧']] },
      { n: 'Store it|储存', c: 'The gas is squeezed into strong tanks and can be kept for a long time.|气体压进坚固的罐子，可以长期保存。', cam: [-4, 4.4, 9], at: [-2, 1.6, -0.3], r: [['Handling|注意', 'very flammable|极易燃']] },
      { n: 'Meet oxygen gently|温和地与氧结合', c: 'In a fuel cell hydrogen joins oxygen from the air without any flame.|燃料电池里，氢和空气中的氧结合，不起火。', cam: [5, 3.6, 7], at: [2.6, 1.1, 0], micro: 'cell', r: [['No flame|没有火焰', 'chemistry only|纯化学反应']] },
      { n: 'Power and water|电和水', c: 'Electricity comes out, and the only exhaust is water and some warmth.|出来的是电，废物只有水和一点热。', cam: [8, 4.6, 12], at: [4.4, 1.2, 0.3], r: [['Catch|难处', 'making and moving hydrogen uses energy|制氢和运氢也耗能']] }
    ],
    micro: {
      cell: {
        n: 'Through the membrane|穿过薄膜', c: 'At one side hydrogen splits into protons and electrons. Protons pass through a thin membrane; electrons must go round the wire, and that is the current.|一边的氢分成质子和电子。质子穿过薄膜，电子只能绕导线走，这就是电流。', cam: [0, 1.5, 15], at: [0, 0.3, 0],
        build: function (K) {
          K.box(0.7, 5, 2.2, '#e0c85a', [0, 0, 0], { o: 0.4 });
          var wire = [[-2.4, 2.4, 0], [-2.4, 3.7, 0], [2.4, 3.7, 0], [2.4, 2.4, 0]];
          K.tube(wire, 0.07, '#48515e', { sharp: true });
          K.flow(wire, 12, '#3fb6ff', 0.17, 0.22, { sharp: true });
          K.ball(0.45, '#ffe27a', [0, 3.7, 0], { e: 1 });
          K.swarm(16, 0.24, '#f4f6fa', function (i, d, c) { var u = frac(c.t * 0.16 + i / 16); d.position.set(-6 + u * 4.6, (rnd(i) - 0.5) * 4, (rnd(i + 1) - 0.5)); });
          K.swarm(18, 0.16, '#ff6a4a', function (i, d, c) { var u = frac(c.t * 0.16 + i / 18); d.position.set(-1.4 + u * 3.2, (rnd(i + 3) - 0.5) * 4, 0.3); }, { e: 0.7 });
          K.swarm(12, 0.3, '#e0453c', function (i, d, c) { var u = frac(c.t * 0.13 + i / 12); d.position.set(6 - u * 4, (rnd(i + 5) - 0.5) * 4, 0); });
          for (var i = 0; i < 5; i++) (function (i) {
            var m = X.molecule(K);
            K.on(function (c) { var u = frac(c.t * 0.11 + i / 5); m.position.set(2 + u * 0.8, 1 - u * 5, 0.7); });
          })(i);
          K.label([-4.4, -2.9, 0], 'hydrogen in|氢气进');
          K.label([4.4, 2.7, 0], 'oxygen in|氧气进');
          K.label([3.2, -3.6, 0], 'water out|水出来');
          K.label([0, -2.9, 0], 'membrane|薄膜');
        }
      }
    },
    facts: ['Fuel cells helped power the Apollo spacecraft, and the astronauts drank the water they made.|阿波罗飞船用燃料电池供电，宇航员喝它产生的水。', 'Sarawak has tested hydrogen buses in Kuching.|砂拉越曾在古晋试行氢能巴士。'],
    quiz: [['What comes out of a fuel cell exhaust?|燃料电池排出什么？', ['Water|水', 'Thick smoke|浓烟', 'Sand|沙子'], 0], ['Green hydrogen is made using…|“绿氢”用什么电制造？', ['Renewable electricity|可再生电力', 'Green paint|绿油漆', 'Coal only|只用煤'], 0]]
  });

  /* ================= FUSION ================= */
  W.topic({
    id: 'fusion', cat: 'gen', e: '🌟', n: 'Fusion: a star in a bottle|核聚变：瓶子里的星星', t: 'The Sun’s way, still being researched|太阳的发电方式，仍在研究中',
    sky: 'deep', thumb: { s: 1, k: 1 },
    build: function (K) {
      K.cyl(7, 7, 0.4, '#3a4458', [0, -2.4, 0]);
      K.torus(4, 1.7, '#8b97a5', [0, 0, 0], { rx: Math.PI / 2, shell: true, o: 0.2 });
      for (var i = 0; i < 16; i++) {
        var a = i / 16 * Math.PI * 2;
        var coil = K.torus(1.95, 0.17, '#d9822b', [Math.cos(a) * 4, 0, Math.sin(a) * 4], { metal: 0.6 });
        coil.rotation.y = -a;
      }
      var plasma = K.torus(4, 0.75, '#c46aff', [0, 0, 0], { rx: Math.PI / 2, own: true, o: 0.35, e: 1 });
      K.on(function (c) {
        var k = c.s === 0 ? W.ease(c.f) : 1;
        plasma.visible = c.s >= 0;
        plasma.material.opacity = 0.12 + k * 0.28 + Math.sin(c.t * 8) * 0.03;
        plasma.material.color.set(c.s >= 1 ? '#ff8ad8' : '#8a7aff');
        plasma.material.emissive.copy(plasma.material.color);
      });
      K.dots(500, '#ffffff', 0.17, function (i, v, c) {
        var u = rnd(i) * Math.PI * 2 + c.t * (1.2 + rnd(i + 1)), w = rnd(i + 2) * Math.PI * 2 + c.t * 3, r = 0.62 * Math.sqrt(rnd(i + 3));
        var R = 4 + Math.cos(w) * r;
        v.set(Math.cos(u) * R, Math.sin(w) * r, Math.sin(u) * R);
      });
      K.label([0, 2.4, -4], 'magnet coils|磁场线圈', { s: [0, 0] });
      K.label([4, 0, 0], 'super-hot plasma|超高温等离子体', { s: [1, 1] });
      K.label([0, 0.4, 0], 'research machine: tokamak|研究装置：托卡马克', { s: [2, 2] });
    },
    stages: [
      { n: 'A magnetic bottle|磁场做的瓶子', c: 'No solid wall can hold something this hot, so strong magnets keep it floating in a ring.|这么热的东西没有容器装得下，只能用强磁场让它悬浮成环。', cam: [0, 8, 15], at: [0, 0, 0], r: [['Shape|形状', 'doughnut|甜甜圈']] },
      { n: 'Atoms join|原子合体', c: 'Very light atoms smash together and fuse, releasing a great deal of energy. That is how the Sun shines.|很轻的原子猛撞后合成一个，放出巨大能量。太阳就是这样发光的。', cam: [6, 4, 9], at: [2.6, 0, 0], micro: 'fuse', r: [['Temperature|温度', 'about 150 million °C|约 1.5 亿 °C']] },
      { n: 'Not ready yet|还在研究', c: 'Scientists have made fusion happen, but no power station uses it yet. Maybe you will help!|科学家已经做出聚变反应，但还没有聚变电厂。也许将来你能帮忙！', cam: [-7, 10, 13], at: [0, 0, 0], r: [['Big project|大型项目', 'ITER, in France|法国的 ITER']] }
    ],
    micro: {
      fuse: {
        n: 'Two light atoms become one|两个轻原子合成一个', c: 'A deuterium and a tritium nucleus fuse into helium, throwing out a fast neutron. The energy of that neutron would become heat.|氘核和氚核合成氦核，甩出一个高速中子。中子的能量将变成热。', cam: [0, 0, 14], at: [0, 0, 0],
        build: function (K) {
          function nuc(p, n) {
            var g = K.group(), at = [[0.32, 0, 0], [-0.32, 0, 0], [0, 0.34, 0.1], [0, -0.34, -0.1]];
            for (var i = 0; i < p + n; i++) K.ball(0.4, i < p ? '#e0563c' : '#8d98a8', at[i], { p: g });
            return g;
          }
          var d = nuc(1, 1), t = nuc(1, 2), he = nuc(2, 2), n = K.ball(0.4, '#8d98a8', [0, 0, 0], {});
          var flash = K.ball(1.4, '#ffe27a', [0, 0, 0], { o: 0.45, e: 1, own: true });
          K.on(function (c) {
            var u = frac(c.t / 4.5), before = u < 0.45, k = before ? u / 0.45 : (u - 0.45) / 0.55;
            d.visible = t.visible = before; he.visible = n.visible = !before;
            d.position.set(-5 + k * 4.6, 0, 0); t.position.set(5 - k * 4.6, 0, 0);
            d.rotation.z = t.rotation.z = c.t * 2;
            he.position.set(-k * 2.2, -k * 1.2, 0); he.rotation.y = c.t;
            n.position.set(k * 6, k * 3.4, 0);
            flash.visible = u > 0.43 && u < 0.6;
            flash.scale.setScalar(0.5 + (u - 0.43) * 12);
          });
          K.label([-3.8, 1.6, 0], 'deuterium|氘');
          K.label([3.8, 1.6, 0], 'tritium|氚');
          K.label([0, -3, 0], 'helium + neutron + energy|氦＋中子＋能量');
        }
      }
    },
    facts: ['The Sun fuses millions of tonnes of hydrogen every second.|太阳每秒让数以百万吨计的氢发生聚变。', 'The starting material for fusion can partly be taken from sea water.|聚变的部分原料可以从海水里提取。'],
    quiz: [['Which shines by fusion?|谁靠聚变发光？', ['The Sun|太阳', 'A torch|手电筒', 'The Moon|月亮'], 0], ['Is there a fusion power station today?|现在有聚变发电厂吗？', ['Not yet|还没有', 'One in every town|每个城镇都有', 'Only in cars|只在汽车里'], 0]]
  });
})();
