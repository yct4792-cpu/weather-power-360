/* The grid: from the power station to the socket at home. */
(function () {
  var T = window.THREE, W = window.W360, X = W.X, M = W.M, rnd = W.rnd, frac = W.frac;

  function sparks(K, pts, n, from, sp, size) {
    K.flow(pts, n, '#ffd21f', size || 0.085, sp || 0.55, { when: function (c) { return c.s >= from; } });
  }
  function span(K, a, b, from) {
    var mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.28, (a[2] + b[2]) / 2];
    K.wire(a, b, 0.28);
    sparks(K, [a, mid, b], 4, from);
  }
  var hour = function (P) { return (P.hour < 10 ? '0' : '') + P.hour + ':00'; };
  function demand(h) {
    var t = [62, 58, 56, 55, 56, 60, 68, 76, 85, 90, 93, 95, 92, 94, 97, 96, 90, 84, 86, 92, 90, 83, 75, 68];
    return t[h];
  }

  W.topic({
    id: 'grid', cat: 'power', e: '🔌', n: 'Power station to socket|电从发电厂到插座', t: 'The long journey through the grid|沿着电网的长途旅行',
    sky: 'day', thumb: { s: 2, k: 1 },
    params: [{ k: 'hour', n: 'Time of day|现在几点', min: 0, max: 23, step: 1, val: 20 }],
    build: function (K, P) {
      K.box(33, 1.6, 8.4, '#a67c52', [-0.5, -0.85, -0.4]);
      K.box(33, 0.1, 8.4, '#86c264', [-0.5, -0.03, -0.4]);
      for (var i = 0; i < 40; i++) {
        var x = -9 + rnd(i) * 11, z = i % 2 ? -3.4 + rnd(i + 1) * 1.5 : 2 + rnd(i + 2) * 1.5;
        K.tree([x, 0, z], 0.5 + rnd(i + 3) * 0.4);
      }
      /* 0 power station: boiler hall, chimney, cooling tower, turbine and generator */
      K.box(2.6, 2.4, 2, '#cdb9a0', [-15, 1.2, -2.4]);
      K.cyl(0.22, 0.3, 4.6, '#b8664a', [-13.3, 2.3, -3.2]);
      [3.6, 4.2].forEach(function (y) { K.cyl(0.26, 0.26, 0.2, '#f2f2f2', [-13.3, y, -3.2]); });
      X.plume(K, [-13.3, 4.7, -3.2], '#e8ecf0', { n: 40, size: 0.6, h: 2.2 });
      X.coolingTower(K, [-11.4, 0, -2.6], 0.85);
      var train = X.powerTrain(K, [-14.9, 1, 0.3], 0.95);
      K.box(4.6, 2.3, 2.1, '#d8d0c2', [-13.75, 1.15, 0.3], { shell: true, o: 0.22 });
      K.label([-14.5, 2.7, 0.3], 'turbine|涡轮', { s: [0, 0] });
      K.label(train.out, 'generator|发电机', { s: [0, 0], i: 'Magnets spinning inside copper coils make electricity. Almost every power station works this way; solar panels are the big exception.|磁铁在铜线圈里旋转就产生电。几乎所有发电厂都这样，太阳能板是最大的例外。' });
      /* 1 step-up transformer yard */
      X.transformer(K, [-9.9, 0, 0.3], 1.25);
      var a = [train.out, [-11.2, 2.3, 0.3], [-10.3, 1.75, 0.3]];
      K.tube(a, 0.045, '#333d4a'); sparks(K, a, 6, 0, 0.6);
      for (var f = -10.9; f <= -8.8; f += 0.3) K.box(0.04, 0.45, 0.04, '#7d8794', [f, 0.22, 1.5]);
      K.box(2.1, 0.04, 0.04, '#7d8794', [-9.85, 0.42, 1.5]);
      K.label([-9.9, 2.3, 0.3], 'step-up transformer|升压变压器', { s: [1, 1] });
      /* 2 high-voltage pylons */
      var p1 = K.pylon([-7.3, 0, 0], 4.2), p2 = K.pylon([-3.6, 0, 0], 4.2), p3 = K.pylon([0.1, 0, 0], 4.2);
      var tx = [-9.55, 1.9, 0.3];
      span(K, tx, p1[1], 2); span(K, tx, p1[2], 2);
      for (var k = 0; k < 4; k++) { span(K, p1[k], p2[k], 2); span(K, p2[k], p3[k], 2); }
      K.label([-3.6, 5, 0], 'high-voltage lines|高压输电线', { s: [2, 2] });
      K.label([-3.6, 2.5, 1.6], 'keep far away|千万远离', { s: [2, 2] });
      /* 3 substation */
      K.box(3, 0.08, 3, '#c9ccd1', [2.6, 0.05, 0]);
      X.transformer(K, [2.3, 0.08, 0.5], 0.95); X.transformer(K, [3.3, 0.08, -0.7], 0.95);
      [-1.4, 1.4].forEach(function (z) { [1.2, 2.6, 4].forEach(function (x) { K.rod([x, 0, z], [x, 1.9, z], 0.04, '#8b97a5'); }); K.rod([1.2, 1.9, z], [4, 1.9, z], 0.035, '#8b97a5'); });
      var s0 = [1.2, 1.9, -1.4], s1 = [2.3, 1.45, 0.5];
      [1, 3].forEach(function (k) { span(K, p3[k], s0, 3); });
      K.tube([s0, [1.8, 1.9, -0.4], s1], 0.03, '#333d4a'); sparks(K, [s0, [1.8, 1.9, -0.4], s1], 4, 3);
      K.label([2.6, 2.7, 0], 'substation|变电站', { s: [3, 3] });
      /* control centre */
      K.box(1.3, 1, 1, '#dfe6ee', [2.6, 0.5, -3.4]);
      K.cyl(0.04, 0.04, 1.1, '#666f7c', [3.1, 1.55, -3.4]);
      var lamps = [];
      for (var w = 0; w < 5; w++) lamps.push(K.box(0.16, 0.18, 0.03, '#35d07f', [2.14 + w * 0.23, 0.6, -2.88], { e: 0.9, own: true }));
      K.on(function (c) { var n = Math.round(demand(P.hour) / 20); lamps.forEach(function (l, i) { l.visible = i < n; }); });
      K.label([2.6, 2.1, -3.4], 'grid control centre|电网调度中心', { s: [7, 7] });
      /* 4 street poles and pole transformer */
      var q1 = X.pole(K, [5.3, 0, 0.2], 2.6), q2 = X.pole(K, [7.4, 0, 0.2], 2.6), q3 = X.pole(K, [9.5, 0, 0.2], 2.6);
      var o1 = [3.3, 1.45, -0.7];
      span(K, o1, q1[0], 4);
      span(K, q1[0], q2[0], 4); span(K, q1[1], q2[1], 4); span(K, q2[0], q3[0], 4); span(K, q2[1], q3[1], 4);
      K.cyl(0.34, 0.34, 0.75, '#6d7d91', [7.4, 1.75, 0.55], { metal: 0.4 });
      K.label([7.4, 3.2, 0.3], 'street transformer|街头变压器', { s: [4, 4] });
      X.road(K, 4.6, 16, 2.2);
      [[5.8, -2.6], [8, -2.6]].forEach(function (h, j) {
        K.house([h[0], 0, h[1]], { w: 1.5, h: 0.95, d: 1.2 });
        var win = K.group();
        [-0.45, 0.45].forEach(function (x) { K.box(0.3, 0.27, 0.03, '#ffe27a', [h[0] + x, 0.95, h[1] + 0.66], { p: win, e: 1 }); });
        span(K, q1[0], [h[0], 1.6, h[1]], 4);
        K.on(function (c) { win.visible = c.s >= 4 && (P.hour >= 19 || P.hour <= 6) && !(P.hour >= 1 && P.hour <= 5 && j); });
      });
      /* 5 your house, cut open */
      var hx = 13;
      K.box(4.4, 0.14, 2.8, '#c9b9a2', [hx, 0.07, -0.5]);
      K.box(4.4, 2.6, 0.1, '#f6e3b8', [hx, 1.4, -1.9]);
      K.box(0.1, 2.6, 2.8, '#ecd29c', [hx - 2.2, 1.4, -0.5], { shell: true });
      K.box(0.1, 2.6, 2.8, '#ecd29c', [hx + 2.2, 1.4, -0.5], { shell: true });
      K.box(4.7, 0.1, 1.75, '#c4532a', [hx, 3.1, -1.25], { rx: 0.42, shell: true });
      K.box(4.7, 0.1, 1.75, '#c4532a', [hx, 3.1, 0.3], { rx: -0.42, shell: true });
      var drop = [q3[1], [10.4, 2.35, 0.5], [hx - 2.25, 2.3, -0.4]];
      K.tube(drop, 0.03, '#333d4a'); sparks(K, drop, 6, 4);
      /* meter and breaker box */
      K.box(0.14, 0.5, 0.4, '#e9edf2', [hx - 2.3, 1.5, -0.4]);
      var dial = K.torus(0.12, 0.02, '#d6453d', [hx - 2.39, 1.55, -0.4], { ry: Math.PI / 2 });
      K.on(function (c) { dial.rotation.x = c.t * demand(P.hour) / 20; });
      K.box(0.75, 0.6, 0.14, '#cfd6de', [hx - 1.55, 1.75, -1.82]);
      for (var m = 0; m < 5; m++) K.box(0.09, 0.22, 0.06, m === 0 ? '#d6453d' : '#2b3442', [hx - 1.82 + m * 0.135, 1.75, -1.73]);
      var lines = [
        [[hx - 2.25, 2.3, -0.4], [hx - 2.3, 1.5, -0.4], [hx - 2.1, 1.75, -1.8], [hx - 1.55, 1.75, -1.82]],
        [[hx - 1.55, 2.05, -1.84], [hx - 1.55, 2.55, -1.84], [hx, 2.55, -1.84], [hx, 2.55, -0.5], [hx, 2.3, -0.5]],
        [[hx - 1.3, 1.5, -1.84], [hx - 1.3, 0.55, -1.84], [hx - 0.5, 0.55, -1.84]],
        [[hx - 0.5, 0.55, -1.84], [hx + 1.55, 0.55, -1.84], [hx + 1.55, 1.1, -1.84]],
        [[hx, 2.55, -1.84], [hx + 1.5, 2.55, -1.84], [hx + 1.5, 2, -1.84]]
      ];
      var cols = ['#c9702e', '#d6453d', '#2f6fd0', '#2f6fd0', '#d6453d'];
      lines.forEach(function (l, i) { K.tube(l, 0.028, cols[i], { sharp: true }); sparks(K, l, 8, 5, 0.3, 0.06); });
      [-0.5, 1.55].forEach(function (x) { K.box(0.26, 0.26, 0.04, '#fbfdff', [hx + x, x > 0 ? 1.1 : 0.55, -1.83]); });
      /* appliances */
      var on = function (c) { return c.s >= 5; };
      var bulb = K.ball(0.19, '#ffe27a', [hx, 2.1, -0.5], { own: true, e: 1 });
      var halo = K.ball(0.55, '#ffe27a', [hx, 2.1, -0.5], { o: 0.18, e: 1 });
      var fan = K.group([hx + 1.5, 1.85, -1.55]);
      var fanb = K.blades(3, 0.45, 0.13, '#63a8e8', [0, 0, 0], { p: fan });
      K.torus(0.52, 0.02, '#8b97a5', [0, 0, 0.05], { p: fan });
      K.box(0.62, 1.35, 0.6, '#eef2f6', [hx - 1.45, 0.82, -0.6]);
      K.box(0.04, 0.4, 0.05, '#8b97a5', [hx - 1.2, 1.1, -0.27]);
      var tv = K.box(1.05, 0.66, 0.08, '#263140', [hx + 0.35, 1.15, -1.78]);
      var pic = K.box(0.95, 0.56, 0.02, '#63c5ff', [hx + 0.35, 1.15, -1.72], { e: 0.8, own: true });
      K.box(1.3, 0.5, 0.45, '#a9855c', [hx + 0.35, 0.39, -1.55]);
      K.person([hx + 0.9, 0.14, 0.3], '#4f9a6a', 0.85);
      K.on(function (c) {
        var lit = on(c), night = P.hour >= 19 || P.hour <= 6;
        bulb.material.emissiveIntensity = lit && night ? 1.2 : 0.05;
        halo.visible = lit && night;
        fanb.rotation.z = lit ? c.t * 9 : 0;
        pic.visible = lit && P.hour >= 7 && P.hour <= 23;
        K.dim = night ? 0.5 : 0;
      });
      K.label([hx - 2.5, 2.1, -0.4], 'meter|电表', { s: [5, 6] });
      K.label([hx - 1.55, 2.3, -1.8], 'breaker box|配电箱', { s: [5, 6], i: 'Breakers switch a circuit off if too much current flows. An RCD switches off very fast if current leaks, for example through a person. Only adults or electricians should touch it.|电流太大时断路器会跳闸；漏电（例如经过人体）时漏电开关会极快断电。只有大人或电工可以碰。' });
      K.label([hx + 1.9, 1.25, -1.8], 'socket|插座', { s: [6, 6] });
      K.label([hx - 1.45, 1.8, -0.6], 'fridge|冰箱', { s: [6, 6] });
      K.label([hx + 1.5, 2.55, -1.55], 'fan|风扇', { s: [6, 6] });
    },
    stages: [
      { n: 'Electricity is made|发电', c: 'At the power station something spins a generator. Malaysia’s grid power comes mostly from gas and coal, with water and sun too.|发电厂里，总有东西在推动发电机旋转。马来西亚电网主要靠天然气和煤，也有水力和太阳能。', cam: [-11, 4.4, 10], at: [-13, 1.5, -0.4], micro: 'coil', r: [['At the generator|发电机出口', '11,000–25,000 V|1.1 万–2.5 万伏'], ['Frequency|频率', '50 Hz']] },
      { n: 'Raise the voltage|升高电压', c: 'A transformer steps the voltage way up. For the same power, higher voltage means less current, so less is lost as heat in the wires.|变压器把电压大幅升高。传同样的电，电压越高电流越小，电线发热浪费就越少。', cam: [-8.4, 3, 7], at: [-10, 1.3, 0.2], micro: 'trafo', r: [['Out|输出', '132,000–500,000 V|13.2 万–50 万伏']] },
      { n: 'Across the country|翻山越岭', c: 'Thick cables hung high on steel towers carry power hundreds of kilometres. The air around them is their insulation, so never fly kites nearby.|粗电缆挂在高高的铁塔上，把电送到几百公里外。周围的空气就是绝缘层，千万别在附近放风筝。', cam: [-3, 5.4, 12.5], at: [-3.8, 2.6, 0], r: [['Voltage|电压', 'up to 500 kV|最高 50 万伏'], ['Speed|速度', 'nearly instant|几乎一瞬间']] },
      { n: 'Substation|变电站', c: 'Near towns, substations step the voltage down and share it out to different areas. Switches can cut off a faulty line.|到了城镇附近，变电站把电压降下来，分给不同区域。开关能切断出故障的线路。', cam: [4.6, 4, 7.6], at: [2.4, 1.1, -0.2], r: [['Out|输出', '33,000 or 11,000 V|3.3 万或 1.1 万伏']] },
      { n: 'Down your street|进入街区', c: 'A street transformer drops the voltage again to the level homes use.|街头变压器再降一次压，变成家里能用的电压。', cam: [9, 3.6, 9], at: [7.4, 1.3, -0.4], r: [['Homes get|家用电压', '240 V'], ['Three-phase|三相电', '415 V']] },
      { n: 'Meter and breaker box|电表和配电箱', c: 'The meter counts the energy you use. The breaker box splits it into circuits and switches off if something goes wrong.|电表记录用了多少电。配电箱把电分成几路，出问题时自动跳闸。', cam: [9.6, 2.8, 4.6], at: [11.4, 1.6, -1.2], r: [['1 unit|1 度电', '1 kWh']] },
      { n: 'Sockets and gadgets|插座和电器', c: 'Hidden wires reach every socket and light. Current flows only when a switch closes a complete loop. Never poke a socket or touch it with wet hands.|藏在墙里的电线通到每个插座和电灯。开关接通、形成回路，电流才会流动。绝不能用东西捅插座，也别湿手去碰。', cam: [14, 3.4, 6.4], at: [13, 1.4, -1], micro: 'coil', r: [['Fan|风扇', 'about 60 W|约 60 瓦'], ['LED bulb|LED 灯', 'about 9 W|约 9 瓦'], ['Air-con|冷气', 'about 1000 W|约 1000 瓦']] },
      { n: 'Always in balance|时刻保持平衡', c: 'Big grids store very little, so power made must match power used every second. The control centre turns stations up and down all day. Try the time slider.|大电网几乎存不了电，发多少要正好等于用多少。调度中心整天调节各电厂出力。拖拖时间滑杆看看。', cam: [6, 14, 25], at: [0, 1, -0.5], d: 12, r: [['Time|时间', hour], ['Demand (illustration)|用电量（示意）', function (P) { return demand(P.hour) + '%'; }]] }
    ],
    micro: {
      coil: M.coil,
      trafo: {
        n: 'Inside a transformer|变压器里面', c: 'The first coil makes a changing magnetic field in the iron ring. That field pushes electrons in the second coil. More turns there means higher voltage. It only works with alternating current.|第一组线圈在铁芯里产生不断变化的磁场，推动第二组线圈里的电子。第二组匝数越多电压越高。只有交流电才行。', cam: [0, 1, 14], at: [0, 0, 0],
        build: function (K) {
          var c = '#6b7685';
          K.box(7, 0.9, 1, c, [0, 2.6, 0], { metal: 0.6 }); K.box(7, 0.9, 1, c, [0, -2.6, 0], { metal: 0.6 });
          K.box(0.9, 4.4, 1, c, [-3.05, 0, 0], { metal: 0.6 }); K.box(0.9, 4.4, 1, c, [3.05, 0, 0], { metal: 0.6 });
          K.coil([-3.05, 0, 0], 0.85, 2.6, 5, 'y', '#d9822b', 0.12);
          K.coil([3.05, 0, 0], 0.85, 3.6, 16, 'y', '#d9822b', 0.07);
          var path = [[-3.05, -2.6, 0.6], [-3.05, 2.6, 0.6], [0, 2.6, 0.6], [3.05, 2.6, 0.6], [3.05, -2.6, 0.6], [0, -2.6, 0.6], [-3.05, -2.6, 0.6]];
          K.tube(path, 0.03, '#8a5bd6', { sharp: true, e: 0.7 });
          K.swarm(26, 0.13, '#b98cff', function (i, d, cx) {
            var u = frac(i / 26 + Math.sin(cx.t * 2) * 0.1);
            K.fieldPath.getPointAt(u, d.position);
            d.scale.setScalar(0.6 + Math.abs(Math.cos(cx.t * 2)) * 0.7);
          }, { e: 0.9 });
          K.fieldPath = K.curve(path, true);
          K.label([-4.8, 1.8, 0], 'few turns in|输入：匝数少');
          K.label([4.8, 2.2, 0], 'many turns: higher voltage out|匝数多：输出电压高');
          K.label([0, 3.6, 0], 'magnetic field (purple)|磁场（紫色）');
          K.label([0, -3.6, 0], 'iron core|铁芯');
        }
      }
    },
    safe: 'Mains electricity can kill. Children never open, repair or poke sockets, plugs, breaker boxes or cables. Stay far from power lines, and tell an adult about broken ones.|市电能致命。小朋友绝不可以拆、修、捅插座、插头、配电箱或电线。远离高压线，看到断落的电线马上告诉大人。',
    facts: [
      'Birds can sit on one power line because current has nowhere else to go through them. Touching two lines, or a line and the ground, is deadly.|小鸟能站在一根电线上，是因为电流没有别的路可走。同时碰到两根线或电线和地面就会致命。',
      'Switching to LED bulbs uses much less electricity for the same light.|改用 LED 灯，同样亮度省电很多。',
      'The electrons in your wires do not race from the station to you. They jiggle to and fro, while the energy travels along almost instantly.|电线里的电子并不是从电厂一路跑到你家，它们只是来回抖动，能量却几乎瞬间送达。'
    ],
    quiz: [
      ['Why raise the voltage for long lines?|长途输电为什么升高电压？', ['Less energy is lost|浪费更少', 'To make wires glow|让电线发光', 'To make it faster to count|方便数数'], 0],
      ['What switches off when something is wrong at home?|家里出故障时谁会断电？', ['The breaker box|配电箱', 'The television|电视机', 'The window|窗户'], 0],
      ['Should you touch a fallen power line?|看到掉下的电线能碰吗？', ['Never, call an adult|绝不，告诉大人', 'Yes, to move it|能，把它移开', 'Only with a stick|用棍子就行'], 0]
    ]
  });
})();
