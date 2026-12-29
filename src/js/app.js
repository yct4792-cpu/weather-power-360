/* Pages: explore, simulator, journeys, quiz, about. */
(function () {
  var W = window.W360, ALL = W.topics;
  var ORDER = ['rain', 'snow', 'lightning', 'wind', 'tap', 'grid', 'store', 'solar', 'hydro', 'turbine', 'gas', 'coal', 'nuclear', 'geo', 'tide', 'bio', 'diesel', 'csp', 'hydrogen', 'fusion'];
  ALL.sort(function (a, b) { return ORDER.indexOf(a.id) - ORDER.indexOf(b.id); });
  var CATS = { all: ['🌈', 'All|全部'], sky: ['⛈️', 'Weather|天气'], water: ['🚰', 'Water|用水'], power: ['🔌', 'Grid|电网储能'], gen: ['⚡', 'Making power|发电'] };

  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('wp360.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('wp360.' + k, JSON.stringify(v)); } catch (e) {} }
  };
  var lang = store.get('lang', 'both'), stars = store.get('stars', {}), cat = 'all', query = '', live = null;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var view = $('#view');
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function two(s) { var a = String(s).split('|'); return [a[0], a[1] == null ? a[0] : a[1]]; }
  /* one line of plain text */
  function txt(s) { var a = two(s); return lang === 'en' ? a[0] : lang === 'zh' ? a[1] : a[0] === a[1] ? a[0] : a[1] + ' ' + a[0]; }
  function t1(s) { return esc(txt(s)); }
  /* block text: Chinese above English */
  function tb(s) { var a = two(s); return lang === 'en' ? esc(a[0]) : lang === 'zh' || a[0] === a[1] ? esc(a[1]) : '<span class="zh">' + esc(a[1]) + '</span><span class="en">' + esc(a[0]) + '</span>'; }
  function short(s) { var a = two(s); return lang === 'en' ? a[0] : a[1]; }

  function say(s) {
    try {
      speechSynthesis.cancel();
      var a = two(s), list = lang === 'en' ? [[a[0], 'en-US']] : lang === 'zh' ? [[a[1], 'zh-CN']] : [[a[1], 'zh-CN'], [a[0], 'en-US']];
      list.forEach(function (x) { var u = new SpeechSynthesisUtterance(x[0]); u.lang = x[1]; u.rate = 0.92; speechSynthesis.speak(u); });
    } catch (e) {}
  }
  function stopLive() { if (live) live.stop(); live = null; try { speechSynthesis.cancel(); } catch (e) {} }

  /* thumbnails are drawn one at a time so the page stays quick */
  var thumbs = {}, queue = [], busy = false;
  function pump() {
    if (busy) return;
    var id = queue.shift();
    if (!id) return;
    busy = true;
    setTimeout(function () {
      var tp = ALL.filter(function (x) { return x.id === id; })[0];
      try {
        if (!$('.stage') && tp) {
          thumbs[id] = thumbs[id] || W.thumb(tp);
          var im = $('img[data-th="' + id + '"]');
          if (im) { im.src = thumbs[id]; im.hidden = false; im.nextElementSibling.hidden = true; }
        }
      } catch (e) { console.error(id, e); }
      busy = false;
      pump();
    }, 30);
  }

  function card(x) {
    return '<a class="card" href="#t-' + x.id + '"><div class="pic ' + (x.sky || '') + '"><img data-th="' + x.id + '" alt="" ' + (thumbs[x.id] ? 'src="' + thumbs[x.id] + '"' : 'hidden') + '><span ' + (thumbs[x.id] ? 'hidden' : '') + '>' + x.e + '</span></div><div class="cbody"><b>' + tb(x.n) + '</b><small>' + tb(x.t) + '</small>' + (stars[x.id] ? '<i>' + '⭐'.repeat(stars[x.id]) + '</i>' : '') + '</div></a>';
  }
  function pageHome() {
    var got = ALL.reduce(function (a, x) { return a + (stars[x.id] || 0); }, 0);
    view.innerHTML = '<div class="page"><section class="hero"><h1>' + tb('From cloud to kettle|从一朵云到家里的电和水') + '</h1><p>' + tb('See rain form, follow water to your tap and electricity to your socket. Turn, zoom, x-ray and dive down to the molecules.|看雨怎样形成，跟着水走到水龙头，跟着电走到插座。转一转、放大、透视，一直钻到分子里面。') + '</p><p class="stars">⭐ ' + got + ' / ' + ALL.length * 3 + '</p></section>' +
      '<input id="q" type="search" placeholder="' + (lang === 'en' ? 'Search…' : '搜索…') + '" aria-label="Search"><div class="chips" id="cats">' +
      Object.keys(CATS).map(function (k) { return '<button type="button" data-c="' + k + '">' + CATS[k][0] + ' ' + t1(CATS[k][1]) + '</button>'; }).join('') +
      '</div><div class="grid" id="grid"></div></div>';
    $('#q').value = query;
    function fill() {
      var q = query.trim().toLowerCase();
      var list = ALL.filter(function (x) { return (cat === 'all' || x.cat === cat) && (!q || (x.n + x.t).toLowerCase().indexOf(q) >= 0); });
      $('#grid').innerHTML = list.map(card).join('') || '<p class="muted">' + t1('Nothing found.|没有找到。') + '</p>';
      $$('#cats button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.c === cat); });
      if (W.webgl()) { queue = list.filter(function (x) { return !thumbs[x.id]; }).map(function (x) { return x.id; }); pump(); }
    }
    $('#q').oninput = function (e) { query = e.target.value; fill(); };
    $$('#cats button').forEach(function (b) { b.onclick = function () { cat = b.dataset.c; fill(); }; });
    fill();
  }

  /* quiz block used on topic pages */
  function quizHtml(list) {
    return list.map(function (q, i) {
      var order = [0, 1, 2].slice(0, q[1].length), k = (i * 7 + q[0].length) % order.length;
      order = order.slice(k).concat(order.slice(0, k));
      return '<div class="box quiz" data-q="' + i + '"><p><b>' + (i + 1) + '.</b> ' + tb(q[0]) + '</p><div class="opts">' + order.map(function (j) { return '<button type="button" data-ok="' + (j === q[2] ? 1 : 0) + '">' + tb(q[1][j]) + '</button>'; }).join('') + '</div></div>';
    }).join('');
  }
  function wireQuiz(root, n, done) {
    var right = 0, answered = 0;
    $$('.quiz', root).forEach(function (box) {
      $$('button', box).forEach(function (b) {
        b.onclick = function () {
          if (box.dataset.done) return;
          if (b.dataset.ok === '1') { b.className = 'right'; if (!box.dataset.missed) right++; box.dataset.done = 1; answered++; if (answered === n) done(right); }
          else { b.className = 'wrong'; box.dataset.missed = 1; }
        };
      });
    });
  }

  function pageTopic(x, start) {
    var i = ALL.indexOf(x), prev = ALL[(i + ALL.length - 1) % ALL.length], next = ALL[(i + 1) % ALL.length];
    var head = '<div class="page"><div class="thead"><a href="#home" class="round" aria-label="Back">←</a><div><h1>' + x.e + ' ' + t1(x.n) + '</h1><small class="muted">' + t1(x.t) + '</small></div></div>';
    var tail = (x.safe ? '<div class="safe">⚠️ ' + tb(x.safe) + '</div>' : '') +
      '<h2 class="sec">💡 ' + t1('Did you know?|你知道吗？') + '</h2><div class="box"><ul class="facts">' + x.facts.map(function (f) { return '<li>' + tb(f) + '</li>'; }).join('') + '</ul></div>' +
      '<h2 class="sec">❓ ' + t1('Quick quiz|小测验') + '</h2>' + quizHtml(x.quiz) + '<p class="stars" id="got"></p>' +
      '<div class="pn"><a href="#t-' + prev.id + '">‹ ' + prev.e + ' ' + t1(prev.n) + '</a><a href="#t-' + next.id + '">' + next.e + ' ' + t1(next.n) + ' ›</a></div></div>';
    var has3d = W.webgl();
    if (!has3d) { view.innerHTML = head + '<p class="box">' + tb('This browser cannot draw 3D. Please open in Chrome or Safari.|这个浏览器画不出 3D，请用 Chrome 或 Safari 打开。') + '</p>' + tail; }
    else {
      view.innerHTML = head + '<div class="two"><div class="sim" id="sim"><div class="stage" id="stage"><div class="badge" id="badge"></div><div class="tools">' +
        '<button type="button" id="zin" aria-label="Zoom in">＋</button><button type="button" id="zout" aria-label="Zoom out">－</button><button type="button" id="zre" aria-label="Reset view">⟲</button><button type="button" id="lab" aria-label="Labels" aria-pressed="true">🏷️</button><button type="button" id="full" aria-label="Full screen">⛶</button></div><div class="pop" id="pop" hidden></div></div>' +
        '<div class="modes" id="modes"><button type="button" data-m="real">👁️ ' + t1('Look|外观') + '</button><button type="button" data-m="xray">🩻 ' + t1('X-ray|透视') + '</button><button type="button" data-m="micro">🔬 ' + t1('Micro|微观') + '</button></div>' +
        '<div class="player"><button type="button" class="pp" id="pp" aria-label="Play or pause">⏸</button><div class="track"><input type="range" id="scrub" min="0" max="' + (x.stages.length * 100 - 1) + '" value="0" aria-label="Timeline"></div><button type="button" class="spd" id="spd">1×</button></div>' +
        (x.params || []).map(function (p) { return '<label class="param"><span>' + t1(p.n) + '</span><b id="v-' + p.k + '">' + p.val + '</b><input type="range" data-k="' + p.k + '" min="' + p.min + '" max="' + p.max + '" step="' + p.step + '" value="' + p.val + '"></label>'; }).join('') +
        '</div><div><div class="steps" id="steps">' + x.stages.map(function (s, k) { return '<button type="button" data-i="' + k + '"><b>' + (k + 1) + '</b>' + esc(short(s.n)) + '</button>'; }).join('') + '</div>' +
        '<div class="box" id="info"></div><div class="reads" id="reads"></div></div></div>' + tail;
      startSim(x, start);
    }
    wireQuiz(view, x.quiz.length, function (right) {
      var n = Math.max(1, Math.round(right / x.quiz.length * 3));
      stars[x.id] = Math.max(stars[x.id] || 0, n);
      store.set('stars', stars);
      $('#got').textContent = '⭐'.repeat(n) + '  ' + right + ' / ' + x.quiz.length;
    });
  }

  function startSim(x, start) {
    var sim, stage = $('#stage'), info = $('#info'), reads = $('#reads'), pop = $('#pop'), readKey = '';
    function drawStage(i) {
      var s = x.stages[i];
      info.innerHTML = '<div class="stepn">' + t1('Step|第几步') + ' ' + (i + 1) + ' / ' + x.stages.length + ' · ' + t1(s.n) + '</div><p class="cap">' + tb(s.c) + '</p><button type="button" class="mini" id="say">🔊 ' + t1('Read|朗读') + '</button>';
      $('#say').onclick = function () { say(s.c); };
      $$('#steps button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.i === i); });
      var el = $('#steps [data-i="' + i + '"]'), bar = $('#steps');
      if (el) bar.scrollLeft = el.offsetLeft - bar.clientWidth / 2 + el.clientWidth / 2;
      pop.hidden = true;
      readKey = '';
      var m = $('#modes [data-m="micro"]');
      m.disabled = !s.micro;
    }
    function drawReads(c) {
      var s = x.stages[c.s], rows = (s.r || []).map(function (r) { return [r[0], typeof r[1] === 'function' ? r[1](sim.P, c) : r[1]]; });
      var key = c.s + lang + rows.map(function (r) { return r[1]; }).join();
      if (key === readKey) return;
      readKey = key;
      reads.innerHTML = rows.map(function (r) { return '<div class="read"><span>' + t1(r[0]) + '</span><b>' + t1(r[1]) + '</b></div>'; }).join('');
    }
    function badge() {
      var b = $('#badge');
      if (!b) return;
      if (sim && sim.st.mode === 'micro') { var m = x.micro[x.stages[sim.st.s].micro]; b.innerHTML = '🔬 ' + t1(m.n); }
      else if (sim && sim.st.mode === 'xray') b.innerHTML = '🩻 ' + t1('X-ray: see inside|透视：看里面');
      else b.innerHTML = '👆 ' + t1('Drag to turn, pinch to zoom|拖动旋转，双指缩放');
      b.classList.remove('gone');
      clearTimeout(badgeTimer);
      if (!sim || sim.st.mode === 'real') badgeTimer = setTimeout(function () { b.classList.add('gone'); }, 5000);
    }
    var badgeTimer = 0;
    sim = W.Sim(stage, x, {
      text: txt,
      info: function (name, body) { pop.innerHTML = '<b>' + t1(name) + '</b><p>' + tb(body) + '</p><button type="button" aria-label="Close">✕</button>'; pop.hidden = false; $('button', pop).onclick = function () { pop.hidden = true; }; },
      stage: function (i) { drawStage(i); },
      mode: function (m) {
        $$('#modes button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.m === m); });
        pop.hidden = true;
        if (m === 'micro') {
          var mi = x.micro[x.stages[sim.st.s].micro];
          info.innerHTML = '<div class="stepn">🔬 ' + t1(mi.n) + '</div><p class="cap">' + tb(mi.c) + '</p><button type="button" class="mini" id="say">🔊 ' + t1('Read|朗读') + '</button> <button type="button" class="mini" id="back">↩ ' + t1('Zoom back out|缩小回去') + '</button>';
          $('#say').onclick = function () { say(mi.c); };
          $('#back').onclick = function () { sim.setMode(sim.st.base); };
        } else drawStage(sim.st.s);
        badge();
      },
      play: function (v) { $('#pp').textContent = v ? '⏸' : '▶'; },
      tick: function (c) {
        if (document.activeElement !== $('#scrub')) $('#scrub').value = Math.round((c.s + Math.min(0.99, c.f)) * 100);
        drawReads(c);
      }
    });
    $$('#modes button').forEach(function (b) { b.onclick = function () { sim.setMode(b.dataset.m); }; b.setAttribute('aria-pressed', b.dataset.m === 'real'); });
    $('#zin').onclick = function () { sim.zoom(1 / 1.3); };
    $('#zout').onclick = function () { sim.zoom(1.3); };
    $('#zre').onclick = function () { sim.reset(); };
    $('#lab').onclick = function () { var on = this.getAttribute('aria-pressed') !== 'true'; this.setAttribute('aria-pressed', on); sim.labels(on); };
    $('#full').onclick = function () {
      var box = $('#sim'), on = box.classList.toggle('full');
      this.textContent = on ? '✕' : '⛶';
      if (on) { var r = view.getBoundingClientRect(); box.style.top = r.top + 'px'; box.style.bottom = (window.innerHeight - r.bottom) + 'px'; }
      else box.style.top = box.style.bottom = '';
    };
    $('#pp').onclick = function () { sim.play(!sim.st.playing); };
    $('#spd').onclick = function () { var s = sim.st.speed === 1 ? 2 : sim.st.speed === 2 ? 0.5 : 1; sim.st.speed = s; this.textContent = (s === 0.5 ? '½' : s) + '×'; };
    $('#scrub').oninput = function () { sim.st.playing = false; $('#pp').textContent = '▶'; sim.scrub(+this.value / 100); };
    $('#scrub').onchange = function () { this.blur(); };
    $$('#steps button').forEach(function (b) { b.onclick = function () { sim.go(+b.dataset.i, 0); sim.play(true); }; });
    $$('.param input').forEach(function (inp) {
      inp.oninput = function () { sim.P[inp.dataset.k] = +inp.value; $('#v-' + inp.dataset.k).textContent = inp.value; readKey = ''; };
    });
    if (start) sim.go(start, 0);
    badge();
    W.current = sim;
    live = sim;
  }

  var WATER = [['☀️', 'Sun lifts water from the sea|太阳把海水变成水汽', 'rain', 0], ['☁️', 'A cloud is born|云诞生', 'rain', 2], ['🌧️', 'Rain falls on the hills|雨落在山上', 'tap', 0], ['🏞️', 'River and reservoir|河流和水库', 'tap', 1], ['🧪', 'Clumping and settling|混凝沉淀', 'tap', 2], ['🏖️', 'Sand filter|砂滤', 'tap', 4], ['🦠', 'Kill the germs|消毒', 'tap', 5], ['🗼', 'Pumped up high|打到高处', 'tap', 6], ['🛣️', 'Pipes under the road|马路下的水管', 'tap', 7], ['🚰', 'Your tap|你家的水龙头', 'tap', 8], ['♻️', 'Sewage cleaned, back to the sea|污水处理后回到大海', 'tap', 9]];
  var POWER = [['🏭', 'A generator spins|发电机旋转', 'grid', 0], ['⬆️', 'Voltage goes up|升压', 'grid', 1], ['🗼', 'Across the country on pylons|铁塔翻山越岭', 'grid', 2], ['🏗️', 'Substation|变电站', 'grid', 3], ['🏘️', 'Street transformer|街头变压器', 'grid', 4], ['🧮', 'Meter and breaker box|电表和配电箱', 'grid', 5], ['🔌', 'Your socket|你家的插座', 'grid', 6]];
  var TABLE = [
    ['solar', 'Renewable|可再生', 'No|不能', 'none|无'], ['hydro', 'Renewable|可再生', 'Yes|能', 'very low|很低'], ['turbine', 'Renewable|可再生', 'If windy|有风就能', 'none|无'],
    ['tide', 'Renewable|可再生', 'With the tides|随潮汐', 'none|无'], ['geo', 'Renewable|可再生', 'Yes|能', 'very low|很低'], ['csp', 'Renewable|可再生', 'With heat stores|靠储热', 'none|无'],
    ['bio', 'Renewable if replanted|持续补种才算', 'Yes|能', 'some, partly re-absorbed|有，部分被吸回'], ['gas', 'Fossil fuel|化石燃料', 'Yes|能', 'high|高'], ['diesel', 'Fossil fuel|化石燃料', 'Yes|能', 'high|高'],
    ['coal', 'Fossil fuel|化石燃料', 'Yes|能', 'highest|最高'], ['nuclear', 'Uses uranium|用铀', 'Yes|能', 'none|无'], ['hydrogen', 'Carries energy|只是搬运能量', 'Yes|能', 'none at the cell|电池本身无']
  ];
  function chain(list) {
    return '<ol class="chain">' + list.map(function (s) { return '<li><span class="ic">' + s[0] + '</span><a href="#t-' + s[2] + '-' + s[3] + '">' + tb(s[1]) + '</a></li>'; }).join('') + '</ol>';
  }
  function byId(id) { return ALL.filter(function (x) { return x.id === id; })[0]; }
  function pageJourney() {
    view.innerHTML = '<div class="page"><h1>🗺️ ' + t1('Two big journeys|两段大旅程') + '</h1><p class="muted">' + tb('Tap a stop to watch it in 3D.|点任何一站，看 3D 模拟。') + '</p>' +
      '<h2 class="sec">💧 ' + t1('Sea to your tap|从大海到水龙头') + '</h2>' + chain(WATER) +
      '<h2 class="sec">⚡ ' + t1('Power station to your socket|从发电厂到插座') + '</h2>' + chain(POWER) +
      '<h2 class="sec">📊 ' + t1('Which power is which?|各种发电比一比') + '</h2><div class="tw"><table><thead><tr><th>' + tb('Source|来源') + '</th><th>' + tb('Kind|类型') + '</th><th>' + tb('At night?|晚上能发吗') + '</th><th>' + tb('CO₂ while running|运行时排碳') + '</th></tr></thead><tbody>' +
      TABLE.map(function (r) { var x = byId(r[0]); return '<tr><td><a href="#t-' + x.id + '">' + x.e + ' ' + tb(x.n) + '</a></td><td>' + tb(r[1]) + '</td><td>' + tb(r[2]) + '</td><td>' + tb(r[3]) + '</td></tr>'; }).join('') +
      '</tbody></table></div><p class="muted">' + tb('A simple comparison for children. Building any power station also has some impact.|给小朋友的简单比较。建造任何电站本身也有影响。') + '</p></div>';
  }

  var round = 0;
  function pageQuiz() {
    var all = [];
    ALL.forEach(function (x) { x.quiz.forEach(function (q) { all.push(q); }); });
    var seed = ++round * 37 + new Date().getDate();
    all = all.map(function (q, i) { return [W.rnd(i + seed), q]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, 10).map(function (a) { return a[1]; });
    view.innerHTML = '<div class="page"><h1>❓ ' + t1('10 questions|十题挑战') + '</h1><p class="muted">' + tb('Tap an answer. Wrong ones turn red, so try again.|点答案。错了会变红，再试一次。') + '</p>' + quizHtml(all) + '<div class="box" id="res" hidden></div><button type="button" id="again">🔄 ' + t1('New questions|换一组') + '</button></div>';
    wireQuiz(view, all.length, function (right) {
      var r = $('#res'); r.hidden = false;
      r.innerHTML = '<p class="score">' + right + ' / ' + all.length + '</p><p>' + tb('Right on the first try.|一次就答对的题数。') + '</p>';
    });
    $('#again').onclick = function () { pageQuiz(); view.scrollTop = 0; };
  }

  function pageAbout() {
    function box(h, b) { return '<h2 class="sec">' + t1(h) + '</h2><div class="box"><p>' + tb(b) + '</p></div>'; }
    view.innerHTML = '<div class="page"><h1>ℹ️ ' + t1('About|关于') + '</h1>' +
      box('How to play|怎么玩', 'Drag to turn. Pinch or use + and − to zoom. X-ray looks inside. Micro shows molecules and electrons; you can also keep zooming in to get there. Move the sliders and watch what changes.|拖动旋转；双指或 ＋－ 缩放；“透视”看里面；“微观”看分子和电子，一直放大也能钻进去；拖动滑杆看变化。') +
      box('Put it on your phone|装到手机上', 'Open the app’s own web link in Chrome on Android and choose Install app (on iPhone: Safari, Share, Add to Home Screen). This works from the app’s own website, not from a preview window.|用 Android 的 Chrome 打开 app 自己的网址，选“安装应用”（iPhone：Safari → 分享 → 添加到主屏幕）。要从 app 自己的网站装，预览窗口里装不了。') +
      box('Honest notes|老实说', 'Models are simplified and not to scale. Numbers are rounded, typical values, written from general knowledge and not checked line by line against sources. Percentages marked “illustration” are made up to show the idea.|模型经过简化、比例不真实。数字是大约的常见值，根据一般知识写成，没有逐条查证。标“示意”的百分比只是为了说明道理。') +
      '<div class="safe">⚠️ ' + tb('Electricity, lightning, fuel and generators can kill. Children never touch wiring, sockets or power lines, and always ask an adult.|电、雷击、燃料和发电机都能致命。小朋友不要碰电线、插座和高压线，一定要找大人。') + '</div></div>';
  }

  function route() {
    stopLive();
    var h = location.hash.slice(1) || 'home';
    var m = /^t-([a-z]+)(?:-(\d+))?$/.exec(h), x = m && byId(m[1]);
    var tab = x ? 'home' : ['journey', 'quiz', 'about'].indexOf(h) >= 0 ? h : 'home';
    $$('#nav a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + tab); });
    queue = [];
    if (x) pageTopic(x, m[2] ? +m[2] : 0);
    else if (tab === 'journey') pageJourney();
    else if (tab === 'quiz') pageQuiz();
    else if (tab === 'about') pageAbout();
    else pageHome();
    view.scrollTop = 0;
  }

  function chrome() {
    var names = ['Explore|探索', 'Journeys|旅程', 'Quiz|测验', 'About|关于'];
    $$('#nav a span').forEach(function (s, i) { s.textContent = short(names[i]); });
    $$('#langs button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.l === lang); });
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh';
  }
  $$('#langs button').forEach(function (b) { b.onclick = function () { lang = b.dataset.l; store.set('lang', lang); chrome(); route(); }; });
  if (store.get('dark', false)) document.documentElement.classList.add('dark');
  $('#theme').onclick = function () { store.set('dark', document.documentElement.classList.toggle('dark')); };
  window.addEventListener('hashchange', route);
  chrome();
  route();
})();
