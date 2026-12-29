/* From the rain on the hills to the water in your tap, and back again. */
(function () {
  var T = window.THREE, W = window.W360, X = W.X, rnd = W.rnd, frac = W.frac;

  function mountain(x, z) {
    var y = 4.6 * Math.exp(-((x + 14.4) * (x + 14.4) / 5 + (z + 1.6) * (z + 1.6) / 5));
    y += 2.4 * Math.exp(-((x + 11) * (x + 11) / 3 + (z + 3) * (z + 3) / 2.5));
    if (x > -10.4) y *= Math.max(0, 1 - (x + 10.4) * 1.2);
    return y + 0.03;
  }
  /* an open tank you can look into */
  function tank(K, x, w, d, h, water, z) {
    z = z || 0;
    K.box(w, 0.12, d, '#aeb6bf', [x, 0.06, z]);
    K.box(w, h, 0.12, '#c7ced6', [x, h / 2, z - d / 2]);
    K.box(0.12, h, d, '#c7ced6', [x - w / 2, h / 2, z]);
    K.box(0.12, h, d, '#c7ced6', [x + w / 2, h / 2, z]);
    K.box(w, h, 0.1, '#c7ced6', [x, h / 2, z + d / 2], { o: 0.24 });
    K.box(w - 0.14, h * 0.72, d - 0.14, water, [x, h * 0.36 + 0.12, z], { o: 0.42, rough: 0.15, cast: false });
  }
  function pipe(K, pts, o) {
    o = o || {};
    K.tube(pts, o.r || 0.11, o.c || '#4f7fb5', { sharp: true, metal: 0.35, shell: true });
    K.flow(pts, o.n || 10, o.flow || '#6fd0ff', 0.085, o.sp || 0.35, { sharp: true, when: o.when });
  }

  W.topic({
    id: 'tap', cat: 'water', e: '🚰', n: 'Rain to your tap|从雨水到水龙头', t: 'Cleaning, pumping and piping water home|净化、加压、送进家门',
    sky: 'day', thumb: { s: 8, k: 1 },
    build: function (K) {
      /* ground with a cut face, so the pipes under it can be seen */
      K.box(34, 2.2, 6.4, '#a67c52', [-0.5, -1.15, -1.2]);
      K.box(34, 0.1, 6.4, '#86c264', [-0.5, -0.03, -1.2]);
      for (var p = 0; p < 90; p++) K.ball(0.05 + rnd(p) * 0.06, '#8a6440', [-17 + rnd(p + 1) * 33, -0.35 - rnd(p + 2) * 1.8, 2.02]);
      K.terrain(9, 6.2, function (x, z) { return mountain(x - 13, z - 1.2); }, function (x, y) { return y > 3.4 ? '#8b7d6b' : y > 1 ? '#3f8547' : '#7fbe5a'; }, { sx: 60, sz: 40 }).position.set(-13, 0, -1.2);
      for (var i = 0; i < 60; i++) {
        var x = -17.2 + rnd(i + 100) * 6.6, z = -4 + rnd(i + 200) * 5.2, y = mountain(x, z);
        if (y < 3.5 && Math.abs(z - 0.2) > 0.6) (i % 2 ? K.pine : K.tree)([x, y - 0.05, z], 0.45 + rnd(i) * 0.3);
      }
      /* rain */
      var cl = K.cloud([-13.6, 7, -1], 2.6, 0.8, 1.6, 48, '#b9c4d6', { flat: true, o: 0.7, size: 1.5 });
      K.dots(320, '#2b8fe6', 0.12, function (i, v, c) {
        if (c.s > 1 && i % 4) return false;
        var u = frac(c.t * 0.9 + rnd(i));
        var x = -16 + rnd(i + 1) * 4.6, z = -2.6 + rnd(i + 2) * 3;
        var g = mountain(x, z);
        v.set(x, 6.6 - u * (6.6 - g), z);
      });
      K.on(function (c) { K.fade(cl, c.s > 1 ? 0.6 : 1); });
      /* river and reservoir with dam */
      var river = [[-13.6, 2.9, -0.4], [-12.2, 1.4, 0.2], [-11, 0.55, 0.4], [-10, 0.35, 0.2], [-9.2, 0.6, 0]];
      K.tube(river, 0.16, '#3f9fe0', { e: 0.15 });
      K.flow(river, 18, '#d9f2ff', 0.07, 0.18);
      K.box(2.6, 1.15, 3.2, '#8b7a55', [-8.6, 0.55, -0.2], { o: 0.22 });
      K.water(2.5, 3.1, [-8.6, 1.02, -0.2], '#5a92a8', { amp: 0.04, o: 0.8 });
      K.box(2.6, 0.9, 3.1, '#5a92a8', [-8.6, 0.5, -0.2], { o: 0.4, cast: false });
      K.box(0.42, 1.55, 3.6, '#b9bfc6', [-7.15, 0.75, -0.2], { shell: true });
      for (var b = 0; b < 16; b++) K.ball(0.1, b % 3 ? '#8a6a3f' : '#5c8a3a', [-9.6 + rnd(b) * 1.8, 1.07, -1.4 + rnd(b + 7) * 2.4]);
      K.label([-13.6, 8.2, -1], 'rain on forest hills|雨落在森林山区', { s: [0, 0] });
      K.label([-8.6, 1.9, -1], 'reservoir|水库', { s: [0, 1] });
      K.label([-7.15, 2.1, -0.2], 'dam|水坝', { s: [1, 1] });

      /* 1 intake screen */
      for (var g = -5; g <= 5; g++) K.box(0.05, 1.1, 0.05, '#48515e', [-6.7, 0.62, g * 0.13], { metal: 0.6 });
      K.box(0.1, 0.1, 1.5, '#48515e', [-6.7, 1.17, 0]);
      pipe(K, [[-7.4, 0.55, 0], [-6.9, 0.55, 0], [-6.2, 0.55, 0], [-5.4, 0.55, 0]], { flow: '#a98a55' });
      [['#7a5c33', 0], ['#4d7f35', 1], ['#7a5c33', 2], ['#9a9a9a', 3]].forEach(function (l) {
        var leaf = K.box(0.22, 0.05, 0.14, l[0], [-6.82, 0.3 + l[1] * 0.22, -0.5 + l[1] * 0.33]);
        K.on(function (c) { leaf.rotation.x = Math.sin(c.t * 2 + l[1]) * 0.4; });
      });
      K.label([-6.7, 1.7, 0], 'screen stops leaves and fish|格栅拦住树叶和鱼', { s: [1, 1] });

      /* 2 coagulation / flocculation */
      tank(K, -4.6, 1.7, 2, 1.5, '#8f8250');
      var paddle = K.group([-4.6, 0.65, 0]);
      K.cyl(0.05, 0.05, 1.4, '#48515e', [0, 0.55, 0], { p: paddle });
      K.box(1.2, 0.3, 0.06, '#d6453d', [0, 0, 0], { p: paddle });
      K.box(0.06, 0.3, 1.2, '#d6453d', [0, 0, 0], { p: paddle });
      K.cyl(0.28, 0.28, 0.55, '#f0f3f6', [-4.6, 2.45, -0.75]);
      K.dots(40, '#ffffff', 0.1, function (i, v, c) { var u = frac(c.t * 0.7 + i / 40); v.set(-4.6 + (rnd(i) - 0.5) * 0.3, 2.2 - u * 1.1, -0.75 + u * 0.4); });
      K.on(function (c) { paddle.rotation.y = c.t * 2.4; });
      K.swarm(46, 0.055, '#6b4a22', function (i, d, c) {
        var a = c.t * 1.6 + i, rr = 0.15 + rnd(i) * 0.55;
        d.position.set(-4.6 + Math.cos(a) * rr, 0.25 + rnd(i + 3) * 0.85, Math.sin(a) * rr);
        d.scale.setScalar(c.s > 2 || (c.s === 2 && c.f > 0.45) ? 1.8 : 0.8);
      });
      K.label([-4.6, 3.1, -0.75], 'alum drips in|加入明矾', { s: [2, 2] });
      pipe(K, [[-3.75, 0.55, 0], [-3.1, 0.55, 0]], { flow: '#a9925f', n: 3 });

      /* 3 settling */
      tank(K, -1.9, 2.4, 2, 1.25, '#8fa58a');
      K.swarm(60, 0.09, '#6b4a22', function (i, d, c) {
        var u = frac(c.t * 0.08 + rnd(i));
        var x = -2.95 + u * 2.1;
        d.position.set(x, Math.max(0.2, 1.05 - u * (1.2 + rnd(i + 1) * 1.6)), -0.8 + rnd(i + 2) * 1.6);
      }, { e: 0.05 });
      K.box(2.2, 0.12, 1.8, '#6b4a22', [-1.9, 0.18, 0]);
      K.label([-1.9, 1.9, 0], 'mud sinks to the bottom|泥沉到池底', { s: [3, 3] });
      pipe(K, [[-0.65, 0.9, 0], [-0.1, 0.9, 0]], { flow: '#a9c8c0', n: 3 });

      /* 4 sand filter */
      var layers = [['#6f7682', 0.22, 'gravel|砾石'], ['#c9a86a', 0.24, 'coarse sand|粗砂'], ['#e8d09a', 0.3, 'fine sand|细砂'], ['#3b3f46', 0.22, 'activated carbon|活性炭']];
      var yy = 0.14;
      layers.forEach(function (l, j) {
        K.box(1.56, l[1], 1.86, l[0], [0.75, yy + l[1] / 2, 0], { rough: 1, shell: true });
        for (var k = 0; k < 26; k++) K.ball(j === 0 ? 0.09 : 0.045, l[0], [0.02 + rnd(k + j * 30) * 1.46, yy + rnd(k + j) * l[1], 0.93]);
        yy += l[1];
      });
      K.box(1.7, 0.1, 2, '#aeb6bf', [0.75, 0.06, 0]);
      K.box(1.56, 0.45, 1.86, '#8fd0c8', [0.75, yy + 0.24, 0], { o: 0.34, cast: false });
      K.box(0.1, 1.65, 2, '#c7ced6', [-0.08, 0.82, 0], { shell: true });
      K.box(0.1, 1.65, 2, '#c7ced6', [1.58, 0.82, 0], { shell: true });
      K.dots(110, '#3aa8ff', 0.09, function (i, v, c) {
        var u = frac(c.t * 0.28 + rnd(i));
        v.set(0.1 + rnd(i + 1) * 1.3, 1.55 - u * 1.4, 0.98);
      });
      K.label([0.75, 2.2, 0], 'filter layers|过滤层', { s: [4, 4] });
      K.label([1.9, 1.05, 1], 'carbon|活性炭', { s: [4, 4] });
      K.label([1.9, 0.65, 1], 'fine sand|细砂', { s: [4, 4] });
      K.label([1.9, 0.2, 1], 'gravel|砾石', { s: [4, 4] });
      pipe(K, [[1.6, 0.35, 0], [2.25, 0.35, 0]], { n: 3 });

      /* 5 chlorine and clear water tank */
      tank(K, 3.1, 1.7, 2, 1.35, '#4fb4ee');
      K.cyl(0.2, 0.2, 0.75, '#f0d23c', [3.1, 2.2, -0.75]);
      K.dots(30, '#e8ff7a', 0.13, function (i, v, c) { var u = frac(c.t * 0.6 + i / 30); v.set(3.1 + (rnd(i) - 0.5) * 0.3, 1.85 - u * 0.95, -0.75 + u * 0.6); });
      K.swarm(30, 0.07, '#7fd23c', function (i, d, c) {
        var alive = c.s < 5 || (c.s === 5 && i / 30 > c.f);
        if (!alive) return false;
        d.position.set(2.45 + rnd(i) * 1.3 + Math.sin(c.t * 2 + i) * 0.07, 0.3 + rnd(i + 4) * 0.7, -0.6 + rnd(i + 8) * 1.2);
      });
      K.label([3.1, 2.95, -0.75], 'a little chlorine|加一点氯', { s: [5, 5] });
      K.label([3.9, 1.5, 0.6], 'germs die|病菌被杀死', { s: [5, 5] });

      /* 6 pumps and the hill tank */
      K.box(1.2, 0.9, 1.3, '#d8c7a6', [4.95, 0.45, -0.3], { shell: true });
      K.cone(1, 0.45, '#a8553a', [4.95, 1.12, -0.3], { seg: 4, ry: Math.PI / 4, shell: true });
      var imp = K.blades(6, 0.3, 0.09, '#d98324', [4.95, 0.45, 0.2]);
      K.torus(0.34, 0.07, '#4f7fb5', [4.95, 0.45, 0.2], { metal: 0.5 });
      K.on(function (c) { imp.rotation.z = -c.t * 7; });
      K.label([4.95, 1.8, -0.3], 'pumps push it uphill|水泵把水推高', { s: [6, 6] });
      pipe(K, [[3.95, 0.4, 0], [4.6, 0.4, 0.2], [5.4, 0.4, 0.2], [6.7, 0.4, -0.3], [6.7, 3.6, -0.3]], { when: function (c) { return c.s >= 5; } });
      [-0.6, 0.6].forEach(function (dx) { [-0.9, 0.3].forEach(function (z) { K.rod([6.7 + dx * 1.2, 0, z], [6.7 + dx * 0.7, 3.5, z], 0.07, '#8b97a5'); }); });
      K.cyl(1.05, 1.05, 1.3, '#dfe6ee', [6.7, 4.2, -0.3], { shell: true });
      K.cyl(0.98, 0.98, 1, '#4fb4ee', [6.7, 4.1, -0.3], { o: 0.45, cast: false });
      K.cone(1.15, 0.4, '#8b97a5', [6.7, 5.05, -0.3], { shell: true });
      K.label([6.7, 5.7, -0.3], 'service reservoir up high|高处的配水池', { s: [6, 7] });

      /* 7 mains under the road */
      var main = [[7.4, 3.6, -0.3], [7.7, 3.4, 0.6], [7.7, 0.1, 2.12], [7.7, -0.85, 2.14], [10.9, -0.85, 2.14], [10.9, 0.05, 2.14], [10.9, 0.3, 1.2], [10.6, 2.9, -0.9], [10.9, 3.35, -0.8]];
      pipe(K, main, { n: 30, sp: 0.12, r: 0.13, when: function (c) { return c.s >= 6; } });
      [8.4, 9.6].forEach(function (x, j) { pipe(K, [[x, -0.85, 2.14], [x, 0.15, 1.9]], { n: 3, r: 0.07 }); K.house([x, 0, -2.6], { w: 0.95, h: 0.65, d: 0.8 }); });
      K.label([9.3, -0.85, 2.3], 'main pipe under the road|马路下的主水管', { s: [7, 7] });

      /* 8 your home, cut open */
      var hx = 12.4;
      K.box(3.6, 0.14, 2.4, '#c9b9a2', [hx, 0.07, -0.2]);
      K.box(3.6, 2.7, 0.1, '#f6e3b8', [hx, 1.45, -1.4]);
      K.box(0.1, 2.7, 2.4, '#ecd29c', [hx - 1.8, 1.45, -0.2], { shell: true });
      K.box(0.1, 2.7, 2.4, '#ecd29c', [hx + 1.8, 1.45, -0.2], { shell: true });
      K.box(3.6, 0.08, 2.4, '#d9c6a0', [hx, 1.45, -0.2], { shell: true });
      K.box(3.9, 0.1, 1.5, '#c4532a', [hx, 3.55, -0.9], { rx: 0.45, shell: true });
      K.box(3.9, 0.1, 1.5, '#c4532a', [hx, 3.55, 0.45], { rx: -0.45, shell: true });
      /* roof tank with float valve */
      K.box(1.1, 0.8, 0.9, '#3f6fb5', [hx - 1.15, 3.2, -0.8], { o: 0.35 });
      var level = K.box(1, 0.6, 0.8, '#4fb4ee', [hx - 1.15, 3.1, -0.8], { o: 0.6, cast: false });
      var ball = K.ball(0.12, '#f08a24', [hx - 0.9, 3.35, -0.6]);
      K.on(function (c) {
        var lv = 0.75 + Math.sin(c.t * 0.5) * 0.2;
        level.scale.y = lv; level.position.y = 2.82 + 0.3 * lv; ball.position.y = 2.84 + 0.6 * lv;
      });
      var down = [[hx - 1.15, 2.8, -0.8], [hx - 1.15, 2.4, -1.28], [hx - 0.2, 2.4, -1.28], [hx - 0.2, 1.15, -1.28]];
      pipe(K, down, { r: 0.06, n: 8, when: function (c) { return c.s >= 7; } });
      pipe(K, [[hx - 1.15, 2.4, -1.28], [hx + 1.2, 2.4, -1.28], [hx + 1.2, 2.1, -1.2]], { r: 0.05, n: 6, when: function (c) { return c.s >= 7; } });
      pipe(K, [[10.9, 0.05, 2.14], [hx - 0.9, 0.2, 0.3], [hx - 0.75, 0.7, -1.28], [hx - 0.55, 0.95, -1.25]], { r: 0.05, n: 6, flow: '#6fd0ff', when: function (c) { return c.s >= 7; } });
      /* kitchen sink and glass */
      K.box(1.3, 0.75, 0.7, '#e9edf2', [hx - 0.35, 0.52, -0.95]);
      K.box(0.55, 0.06, 0.45, '#8b97a5', [hx - 0.2, 0.93, -0.9], { metal: 0.7 });
      K.tube([[hx - 0.2, 0.9, -1.25], [hx - 0.2, 1.3, -1.2], [hx - 0.2, 1.3, -0.95], [hx - 0.2, 1.18, -0.92]], 0.045, '#aab4bf', { metal: 0.8 });
      K.dots(26, '#35a7ff', 0.08, function (i, v, c) { if (c.s < 8) return false; var u = frac(c.t * 1.4 + i / 26); v.set(hx - 0.2, 1.16 - u * 0.2, -0.92); });
      K.cyl(0.1, 0.08, 0.24, '#bfe6ff', [hx + 0.2, 1.02, -0.85], { o: 0.5 });
      /* shower and toilet */
      K.ball(0.14, '#aab4bf', [hx + 1.2, 2.05, -1.1], { metal: 0.7 });
      K.dots(90, '#4fb4ee', 0.07, function (i, v, c) { if (c.s < 8) return false; var u = frac(c.t * 1.1 + rnd(i)); v.set(hx + 1.2 + (rnd(i + 1) - 0.5) * u * 0.8, 2.0 - u * 0.45, -1.1 + (rnd(i + 2) - 0.5) * u * 0.7); });
      K.cyl(0.24, 0.18, 0.4, '#fbfdff', [hx + 1.15, 0.35, -0.6]);
      K.box(0.45, 0.55, 0.22, '#fbfdff', [hx + 1.15, 0.72, -1.05]);
      K.person([hx + 0.55, 0.14, -0.35], '#4f9a6a', 0.85);
      K.label([hx - 1.15, 4.2, -0.8], 'roof tank|屋顶水箱', { s: [7, 8], i: 'Many Malaysian homes have a tank in the roof. A floating ball closes the inlet when it is full. It should be cleaned now and then, by an adult.|很多马来西亚房子屋顶有水箱。水满时浮球会关上进水口。要由大人定期清洗。' });
      K.label([hx - 0.4, 1.7, -0.9], 'kitchen tap|厨房水龙头', { s: [8, 8] });
      K.label([hx + 1.3, 2.5, -1.1], 'shower|花洒', { s: [8, 8] });
      K.label([hx + 1.3, 1.2, -0.9], 'toilet|马桶', { s: [8, 9] });

      /* 9 used water */
      var sewer = [[hx + 1.15, 0.15, -0.4], [hx + 1.15, -0.2, 2.16], [hx + 1.15, -1.55, 2.16], [15.6, -1.55, 2.16], [15.6, -0.1, 2.0], [15.4, 0.6, 0.6]];
      pipe(K, sewer, { c: '#7a6a55', flow: '#a08050', n: 16, sp: 0.16, when: function (c) { return c.s >= 9; } });
      tank(K, 15.4, 1.5, 1.8, 0.95, '#8a7d52', -0.1);
      K.swarm(24, 0.08, '#ffffff', function (i, d, c) { var u = frac(c.t * 0.35 + rnd(i)); d.position.set(14.8 + rnd(i + 1) * 1.2, 0.15 + u * 0.55, -0.8 + rnd(i + 2) * 1.4); }, { o: 0.6 });
      K.label([15.4, 1.7, -0.1], 'sewage treatment|污水处理厂', { s: [9, 9] });
      K.label([13.6, -1.55, 2.4], 'sewer|污水管', { s: [9, 9] });
    },
    stages: [
      { n: 'Rain on the hills|山上下雨', c: 'Forests on the hills soak up rain like a sponge and release it slowly into streams. That is why water catchment forests are protected.|山上的森林像海绵一样吸住雨水，再慢慢放进溪流。所以集水区森林要保护。', cam: [-9, 7, 14], at: [-12.6, 3, -0.5], r: [['Raw water|原水', 'muddy, with germs|浑浊、有病菌']] },
      { n: 'River to reservoir|河流进水库', c: 'Streams join into rivers. A dam holds some back in a reservoir so there is water in dry weeks too.|溪流汇成河。水坝拦住一部分存进水库，干旱时也有水用。', cam: [-5.5, 5, 9], at: [-8.3, 1, 0], r: [['Screen gaps|格栅缝隙', 'a few cm|几厘米']] },
      { n: 'Clump the dirt|让脏东西抱团', c: 'At the treatment plant, alum is stirred in. It makes tiny bits of clay stick together into bigger fluffy clumps.|在净水厂加入明矾搅拌，让细小的泥粒黏在一起，变成大团的“絮凝体”。', cam: [-3, 3.6, 6.6], at: [-4.6, 1, 0], micro: 'floc', r: [['Step|工序', 'coagulation|混凝、絮凝']] },
      { n: 'Let it settle|静置沉淀', c: 'In a calm, long tank the heavy clumps sink. Clearer water flows off the top.|在又长又静的池子里，沉重的絮团沉到底部，上层较清的水流出去。', cam: [0, 3.6, 6.8], at: [-1.9, 0.7, 0], r: [['Removes|去掉', 'most of the mud|大部分泥沙']] },
      { n: 'Filter through sand|砂滤', c: 'The water seeps down through carbon, sand and gravel. Small specks get trapped between the grains.|水慢慢渗过活性炭、砂和砾石，细小颗粒被卡在缝隙里。', cam: [2.4, 2.8, 6], at: [0.75, 0.85, 0], micro: 'sand', r: [['Removes|去掉', 'fine specks|细小颗粒']] },
      { n: 'Kill the germs|消毒', c: 'A carefully measured bit of chlorine kills germs, and keeps the water safe on its long trip through the pipes.|加入定量的氯杀死病菌，也让水在长长的管道里保持安全。', cam: [4.6, 3.6, 6.6], at: [3.1, 1.2, 0], micro: 'germ', r: [['Now|现在', 'treated water|处理过的水']] },
      { n: 'Pump it up high|打到高处', c: 'Pumps lift the clean water into tanks on hills or towers. From up there gravity pushes it down to homes with steady pressure.|水泵把干净水送到山上或高塔的水池，再靠重力往下流，家里就有稳定的水压。', cam: [10, 6, 12], at: [6, 2.4, 0], r: [['10 m of height|每高 10 米', 'about 1 bar pressure|约 1 个大气压']] },
      { n: 'Pipes to your street|管道送到街上', c: 'Big mains run under the road. Smaller pipes branch off to every house, through a meter that counts how much you use.|粗大的主水管埋在马路下，再分出小管接到每家，经过水表记下用了多少。', cam: [10.6, 1.6, 10], at: [9.6, 0.6, 1], r: [['Meter counts|水表单位', '1 m³ = 1000 litres|1 立方米＝1000 升']] },
      { n: 'Water at home|家里的水', c: 'The kitchen tap often comes straight from the main. Shower and toilet are usually fed by the roof tank. Boil or filter water before drinking it.|厨房龙头常直接接水管，花洒和马桶多由屋顶水箱供水。喝之前要煮开或过滤。', cam: [14.6, 4.2, 7.4], at: [12.2, 1.8, -0.6], r: [['Boil|煮开', '100 °C']] },
      { n: 'Used water goes on|脏水的去处', c: 'Water from sinks and toilets flows down sewers to a sewage plant, where helpful microbes eat the waste before it returns to rivers and the sea.|水槽和马桶的脏水顺污水管流到处理厂，有益微生物吃掉脏物后，水才回到河海，继续水循环。', cam: [16, 3.4, 11], at: [13.8, -0.1, 0.4], r: [['Tip|小提示', 'no oil or wipes down the drain|别把油和湿巾冲进下水道']] }
    ],
    micro: {
      floc: {
        n: 'Why the dirt clumps|泥粒为什么会抱团', c: 'Clay specks carry a little negative charge and push each other away. Alum brings positive charges that cancel it, so they stick together.|泥粒带一点负电，互相推开。明矾带来正电中和它，泥粒就能黏成一团。', cam: [0, 0, 13], at: [0, 0, 0],
        build: function (K) {
          var specks = [];
          for (var i = 0; i < 30; i++) {
            var g = K.group();
            K.ball(0.36 + rnd(i) * 0.14, '#8a6a42', [0, 0, 0], { p: g, rough: 1 });
            var minus = K.box(0.28, 0.07, 0.07, '#3f8cff', [0, 0, 0.55], { p: g, e: 0.8 });
            var a = i * 2.4, r = 0.3 + Math.sqrt(i % 10) * 0.5, cl = i % 3;
            specks.push({ g: g, m: minus, home: [(rnd(i + 2) - 0.5) * 8, (rnd(i + 3) - 0.5) * 6, (rnd(i + 4) - 0.5) * 2], clump: [(cl - 1) * 3 + Math.cos(a) * r * 0.8, (cl === 1 ? 0.8 : -0.8) + Math.sin(a) * r * 0.8, rnd(i) - 0.5] });
          }
          K.swarm(40, 0.14, '#ffe27a', function (i, d, c) {
            var s = specks[i % specks.length];
            var k = W.ease(c.f * 1.6 - 0.1);
            d.position.set((rnd(i + 20) - 0.5) * 9 * (1 - k) + s.g.position.x * k, 4 * (1 - k) + s.g.position.y * k + Math.sin(c.t * 3 + i) * 0.2, s.g.position.z * k + 0.6);
          }, { e: 0.7 });
          K.on(function (c) {
            var k = W.ease((c.f - 0.25) * 2);
            specks.forEach(function (s, i) {
              s.g.position.set(s.home[0] + (s.clump[0] - s.home[0]) * k + Math.sin(c.t * 2 + i) * 0.2 * (1 - k), s.home[1] + (s.clump[1] - s.home[1]) * k - (c.f > 0.75 ? (c.f - 0.75) * 7 : 0), s.home[2] + (s.clump[2] - s.home[2]) * k);
              s.m.visible = k < 0.6;
            });
          });
          K.label([-3.4, 3.4, 0], 'yellow = alum (+)|黄＝明矾（正电）');
          K.label([3.2, -3.4, 0], 'brown = clay (−)|棕＝泥粒（负电）');
        }
      },
      sand: {
        n: 'Squeezing between sand grains|穿过砂粒缝隙', c: 'Water finds its way through the gaps. Specks bump into grains and stay behind.|水能从缝隙里绕过去，杂质撞上砂粒就被留下了。', cam: [0, 0, 14], at: [0, 0, 0],
        build: function (K) {
          var grains = [];
          for (var r = 0; r < 5; r++) for (var q = 0; q < 7; q++) {
            var x = -4.5 + q * 1.5 + (r % 2) * 0.75, y = 3 - r * 1.5;
            grains.push([x, y]);
            K.ball(0.66, ['#e3c98f', '#d6b577', '#efd9a6'][(r + q) % 3], [x, y, -rnd(r * 7 + q) * 0.4], { rough: 1 });
          }
          K.dots(260, '#3aa8ff', 0.2, function (i, v, c) {
            var u = frac(c.t * 0.12 + rnd(i)), y = 4.6 - u * 9.4;
            var lane = -4.5 + Math.floor(rnd(i + 1) * 7) * 1.5 + 0.375;
            v.set(lane + Math.sin((3 - y) / 1.5 * Math.PI) * 0.5, y, 0.6);
          });
          for (var s = 0; s < 14; s++) (function (s) {
            var speck = K.ball(0.17, '#6b4a22', [0, 0, 0.8]);
            var g = grains[7 + ((s * 5) % 21)];
            K.on(function (c) {
              var u = frac(c.t * 0.1 + rnd(s)), k = Math.min(1, u * 1.8);
              speck.position.set(g[0] + (rnd(s + 3) - 0.5) * 0.7, 4.8 + (g[1] + 0.68 - 4.8) * k, 0.55);
            });
          })(s);
          K.label([0, 4.5, 0], 'muddy water in|浑水进来');
          K.label([0, -4.6, 0], 'clearer water out|清水出去');
        }
      },
      germ: {
        n: 'Chlorine against germs|氯对付病菌', c: 'Chlorine breaks through a germ’s outer coat and damages what is inside, so it can no longer make you ill.|氯穿透病菌的外壳，破坏里面的物质，病菌就不能让人生病了。', cam: [0, 0, 13], at: [0, 0, 0],
        build: function (K) {
          var germs = [];
          [[-3, 1.4], [2.6, 1.8], [0, -1.2], [-3.2, -2], [3.4, -1.6]].forEach(function (p, i) {
            var g = K.group([p[0], p[1], 0]);
            var body = K.ball(0.7, '#6cc04a', [0, 0, 0], { p: g, own: true, o: 0.85 });
            body.scale.set(1.6, 0.9, 0.9);
            K.tube([[1.05, 0, 0], [1.5, 0.25, 0], [1.9, -0.2, 0], [2.3, 0.15, 0]], 0.05, '#4f9a34', { p: g });
            var bits = [];
            for (var b = 0; b < 9; b++) bits.push(K.ball(0.14, '#3f7f2a', [Math.cos(b) * 0.6, Math.sin(b * 2) * 0.35, 0.4], { p: g }));
            germs.push({ g: g, body: body, bits: bits, p: p, i: i });
          });
          var cls = [];
          for (var k = 0; k < 20; k++) cls.push(K.ball(0.22, '#e6f25a', [0, 0, 0], { e: 0.8 }));
          K.on(function (c) {
            germs.forEach(function (m) {
              var dead = W.clamp((c.f - 0.2 - m.i * 0.12) * 4);
              m.body.material.opacity = 0.85 - dead * 0.6;
              m.body.scale.set(1.6 + dead * 0.5, 0.9 - dead * 0.2, 0.9);
              m.g.rotation.z = Math.sin(c.t * 2 * (1 - dead) + m.i) * 0.25;
              m.bits.forEach(function (b, j) { b.position.set(Math.cos(j) * (0.6 + dead * 1.2), Math.sin(j * 2) * (0.35 + dead), 0.4); });
            });
            cls.forEach(function (s, i) {
              var t = germs[i % germs.length], k = W.ease(frac(c.t * 0.25 + rnd(i)) * 1.4);
              s.position.set((rnd(i + 1) - 0.5) * 11 * (1 - k) + t.p[0] * k, (rnd(i + 2) - 0.5) * 8 * (1 - k) + t.p[1] * k, 0.7);
            });
          });
          K.label([0, 3.6, 0], 'green = germ, yellow = chlorine|绿＝病菌，黄＝氯');
        }
      }
    },
    facts: [
      'Only about 3 in every 100 drops of water on Earth are fresh water, and most of those are locked in ice or underground.|地球上的水每 100 滴只有约 3 滴是淡水，而且大多锁在冰里或地下。',
      'A tap left running can waste about 6 litres or more every minute.|开着水龙头不关，每分钟大约浪费 6 升以上。',
      'Some countries also turn sea water into drinking water by pushing it through very fine membranes. It needs a lot of energy.|有些国家把海水压过极细的膜变成饮用水，但很耗电。'
    ],
    quiz: [
      ['What is alum for?|明矾有什么用？', ['Making dirt clump together|让脏东西抱团', 'Making water sweet|让水变甜', 'Colouring water|给水染色'], 0],
      ['Which step kills germs?|哪一步杀死病菌？', ['Adding chlorine|加氯', 'The leaf screen|拦树叶的格栅', 'The water meter|水表'], 0],
      ['Why put water tanks up high?|水池为什么建在高处？', ['Gravity gives pressure|重力带来水压', 'To be nearer the Sun|离太阳近', 'So birds can drink|给鸟喝'], 0]
    ]
  });
})();
