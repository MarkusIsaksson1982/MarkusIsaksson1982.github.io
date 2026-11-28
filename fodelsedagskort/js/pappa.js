/* Pappa: fast i en kaffe–dator-slinga. Barnet bygger ut mönstret med block. */
(function (root) {
  'use strict';
  var h = K.h, W = 640, H = 300;
  var STATIONS = [80, 205, 330, 455, 570];
  var BASE = {
    kaffe:  { id: 'kaffe',  label: '☕ dricka kaffe',       emoji: '☕', st: 1, pose: 'sit',  text: 'Pappa dricker kaffe', say: 'dricker kaffe', kaffe: 1, pepp: 1 },
    jobba:  { id: 'jobba',  label: '💻 jobba vid datorn',   emoji: '💻', st: 0, pose: 'work', text: 'Pappa jobbar vid datorn', say: 'jobbar vid datorn', pepp: 0 },
    saga:   { id: 'saga',   label: '📖 läsa saga',          emoji: '📖', st: 2, pose: 'sit',  text: 'Pappa läser en saga', say: 'läser en saga', pepp: 2 },
    tv:     { id: 'tv',     label: '📺 titta på TV',        emoji: '📺', st: 3, pose: 'sit',  text: 'Pappa tittar på TV', say: 'tittar på TV', pepp: 1 },
    pingis: { id: 'pingis', label: '🏓 spela pingis',       emoji: '🏓', st: 4, pose: 'dance', text: 'Pappa spelar pingis', say: 'spelar pingis', pepp: 3 }
  };
  var ROR = { sitta: 'sit', hoppa: 'jump', dansa: 'dance', snurra: 'dance', ga: 'work', strack: 'cheer' };
  var uid = 0;
  function nid() { return 'n' + (++uid); }

  function acts() {
    var a = {}; Object.keys(BASE).forEach(function (k) { a[k] = BASE[k]; });
    K.ext().aktiviteter.forEach(function (e) { a[e.id] = { id: e.id, label: e.emoji + ' ' + e.namn, emoji: e.emoji, st: 2, pose: ROR[e.rorelse] || 'work', text: e.text, say: e.text, pepp: e.pepp, ext: true }; });
    return a;
  }
  function node(t, a, n) { return { id: nid(), t: t, a: a, n: n, kids: [] }; }

  function simulate(prog, maxEv) {
    var A = acts(), v = { kaffe: 0, pepp: 0 }, ev = [], maxK = 0, ks = 0;
    function exec(nodes) {
      for (var i = 0; i < nodes.length; i++) {
        if (ev.length >= maxEv) return;
        var n = nodes[i];
        if (n.t === 'act') { var a = A[n.a]; if (!a) continue; if (a.kaffe) { v.kaffe += a.kaffe; ks++; } v.pepp += a.pepp; if (v.kaffe > maxK) maxK = v.kaffe; ev.push({ id: n.id, act: a, kaffe: v.kaffe, pepp: v.pepp }); }
        else if (n.t === 'set') { v.kaffe = 0; ev.push({ id: n.id, set: true, kaffe: 0, pepp: v.pepp }); }
        else if (n.t === 'if') { var c = v.kaffe > n.n; ev.push({ id: n.id, cond: c, kaffe: v.kaffe, pepp: v.pepp, n: n.n }); if (c) exec(n.kids); }
        else if (n.t === 'rep') { for (var r = 0; r < n.n; r++) exec(n.kids); }
      }
    }
    for (var p = 0; p < 7 && ev.length < maxEv && prog.length; p++) exec(prog);
    return { ev: ev, maxK: maxK, kaffeSips: ks, seen: ev.reduce(function (s, e) { if (e.act) s[e.act.id] = true; return s; }, {}) };
  }

  /* kodgenerering */
  function esc(s) { return String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"'); }
  function genAll(prog) {
    var A = acts();
    function blockLines(nodes, ind, out) {
      var pad = new Array(ind + 1).join('  ');
      nodes.forEach(function (n) {
        if (n.t === 'act') out.push(pad + A[n.a].label.replace(/^\S+\s/, '').replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, ''));
        else if (n.t === 'set') out.push(pad + 'sätt [kaffe] till 0');
        else if (n.t === 'if') { out.push(pad + 'om <(kaffe) > ' + n.n + '> då'); blockLines(n.kids, ind + 1, out); }
        else if (n.t === 'rep') { out.push(pad + 'upprepa ' + n.n + ' gånger'); blockLines(n.kids, ind + 1, out); }
      });
    }
    function codeLines(nodes, ind, out, tab) {
      var pad = new Array(ind + 1).join(tab);
      nodes.forEach(function (n) {
        if (n.t === 'act') { var a = A[n.a]; out.push(pad + 'gor("' + esc(a.say) + '", ' + a.pepp + ')'); if (a.kaffe) out.push(pad + 'kaffe = kaffe + ' + a.kaffe); }
        else if (n.t === 'set') out.push(pad + 'kaffe = 0');
        else if (n.t === 'if') { out.push(pad + 'if kaffe > ' + n.n + ' then'); codeLines(n.kids, ind + 1, out, tab); out.push(pad + 'end'); }
        else if (n.t === 'rep') { out.push(pad + 'for i = 1, ' + n.n + ' do'); codeLines(n.kids, ind + 1, out, tab); out.push(pad + 'end'); }
      });
    }
    var b = ['när grön flagga klickas', 'sätt [kaffe] till 0', 'för alltid']; blockLines(prog, 1, b);
    if (!prog.length) b.push('  (inga block än)');
    var l = ['local kaffe = 0', 'local pepp = 0', '', 'local function gor(vad, extra)   -- gor = "gör"', '  print("Pappa " .. vad)', '  pepp = pepp + extra', 'end', '', 'for varv = 1, 6 do   -- "för alltid" skulle aldrig ta slut, så här blir det 6 varv'];
    codeLines(prog, 1, l, '  '); if (!prog.length) l.push('  -- (inga block än)'); l.push('end', 'print("Pepp: " .. pepp)');
    var u = ['local kaffe = 0', 'local pepp = 0', '', 'local function gor(vad, extra)', '\tprint("Pappa " .. vad)', '\tpepp += extra', '\ttask.wait(1)', 'end', '', 'while true do   -- för alltid'];
    codeLines(prog, 1, u, '\t'); if (!prog.length) u.push('\t-- (inga block än)'); u.push('end');
    u = u.map(function (x) { return x.replace(/^(\t*)kaffe = kaffe \+ (\d+)$/, '$1kaffe += $2'); });
    return [{ titel: 'Pappas program', note: 'Det här är koden för just ditt program – den ändras när du bygger om.', block: b.join('\n'), lua: l.join('\n'), luau: u.join('\n') }];
  }

  K.screens.pappa = function (main) {
    var prog = [node('act', 'kaffe'), node('act', 'jobba')], target = null, playing = false, runs = 0, missionsDone = {}, played = false;
    var cv = K.canvas(W, H), log = h('div', { class: 'log', 'aria-live': 'polite' }), varsEl = h('div', { class: 'hud' });
    var progEl = h('div', { class: 'prog' }), paletteEl = h('div', { class: 'pool' }), missEl = h('ul', { class: 'missions' }), resEl = h('div');
    var A = acts();
    var P = { x: STATIONS[0], tx: STATIONS[0], pose: 'work', emoji: '💻', t: 0, busy: 0, say: '' };
    var queue = [], cur = null, hl = null, vars = { kaffe: 0, pepp: 0 };

    function missions() { return [
      { id: 'saga', text: 'Få Pappa att läsa en saga 📖', ok: function (s) { return !!s.seen.saga; } },
      { id: 'tv', text: 'Få Pappa att titta på TV 📺', ok: function (s) { return !!s.seen.tv; } },
      { id: 'pingis', text: 'Få Pappa att spela pingis 🏓', ok: function (s) { return !!s.seen.pingis; } },
      { id: 'kaffe', text: 'Pappa ska dricka kaffe, men aldrig mer än 3 koppar i rad (variabeln kaffe)', ok: function (s) { return s.kaffeSips > 0 && s.maxK <= 3; } }
    ]; }
    function renderMissions(sim) {
      missEl.textContent = '';
      missions().forEach(function (m) { var ok = !!missionsDone[m.id]; missEl.appendChild(h('li', { class: ok ? 'ok' : '', text: m.text })); });
    }
    function renderVars() { varsEl.textContent = ''; varsEl.appendChild(h('span', { class: 'chip', text: '☕ kaffe = ' + vars.kaffe })); varsEl.appendChild(h('span', { class: 'chip', text: '⚡ pepp = ' + vars.pepp })); }

    function nodeEl(n, depth) {
      var wrap = h('div', { class: 'node' });
      var cls = n.t === 'act' ? (A[n.a].ext ? 'blk ext' : 'blk act') : n.t === 'set' ? 'blk vr' : 'blk ct';
      var label;
      if (n.t === 'act') label = A[n.a].label; else if (n.t === 'set') label = '📦 sätt kaffe till 0'; else if (n.t === 'if') label = '❓ om kaffe > '; else label = '🔁 upprepa ';
      var b = h('div', { class: cls + (hl === n.id ? ' hl' : ''), 'data-node': n.id }, label);
      if (n.t === 'if' || n.t === 'rep') {
        var num = h('button', { class: 'n x', style: 'font-weight:900;border:0;cursor:pointer', title: 'Byt tal', text: String(n.n), 'aria-label': 'Ändra talet', onclick: function () { if (playing) return; n.n = n.t === 'if' ? (n.n % 5) + 1 : (n.n % 5) + 1 < 2 ? 2 : (n.n % 5) + 1; draw(); } });
        b.appendChild(num); if (n.t === 'if') b.appendChild(document.createTextNode(' då')); else b.appendChild(document.createTextNode(' gånger'));
      }
      b.appendChild(h('button', { class: 'x', 'aria-label': 'Ta bort', text: '✕', onclick: function () { if (playing) return; remove(prog, n); if (target === n) target = null; draw(); } }));
      wrap.appendChild(b);
      if (n.t === 'if' || n.t === 'rep') {
        var kids = h('div', { class: 'kids' });
        n.kids.forEach(function (k) { kids.appendChild(nodeEl(k, depth + 1)); });
        kids.appendChild(h('button', { class: 'slot' + (target === n ? ' active' : ''), type: 'button', text: target === n ? '⬇ nästa block hamnar här' : '＋ lägg till här', onclick: function () { target = n; draw(); } }));
        wrap.appendChild(kids);
      }
      return wrap;
    }
    function remove(list, n) { var i = list.indexOf(n); if (i >= 0) { list.splice(i, 1); return true; } return list.some(function (x) { return x.kids && remove(x.kids, n); }); }
    function add(n) { if (playing) return; (target ? target.kids : prog).push(n); if (n.t === 'if' || n.t === 'rep') target = n; draw(); }

    function drawEditor() {
      progEl.textContent = '';
      progEl.appendChild(h('div', { class: 'blk ev' }, '🚩 när grön flagga klickas'));
      progEl.appendChild(h('div', { class: 'blk vr' }, '📦 sätt kaffe till 0'));
      var loopB = h('div', { class: 'blk ct' }, '🔁 för alltid'); progEl.appendChild(loopB);
      var kids = h('div', { class: 'kids' });
      prog.forEach(function (n) { kids.appendChild(nodeEl(n, 0)); });
      kids.appendChild(h('button', { class: 'slot' + (!target ? ' active' : ''), type: 'button', text: !target ? '⬇ nästa block hamnar här' : '＋ lägg till i slingan', onclick: function () { target = null; draw(); } }));
      progEl.appendChild(kids);
    }
    function drawPalette() {
      paletteEl.textContent = '';
      Object.keys(A).forEach(function (k) { var a = A[k]; paletteEl.appendChild(h('button', { class: 'blk ' + (a.ext ? 'ext' : 'act'), type: 'button', onclick: function () { add(node('act', k)); } }, a.label)); });
      paletteEl.appendChild(h('button', { class: 'blk ct', type: 'button', onclick: function () { add(node('if', null, 2)); } }, '❓ om kaffe > ◻ då'));
      paletteEl.appendChild(h('button', { class: 'blk ct', type: 'button', onclick: function () { add(node('rep', null, 2)); } }, '🔁 upprepa ◻ gånger'));
      paletteEl.appendChild(h('button', { class: 'blk vr', type: 'button', onclick: function () { add(node('set')); } }, '📦 sätt kaffe till 0'));
    }
    function draw() { drawEditor(); Farbror.refresh(); }

    /* ---- scen ---- */
    function drawRoom(t) {
      var ctx = cv.getContext('2d');
      ctx.fillStyle = '#f4e3c4'; ctx.fillRect(0, 0, W, 230); ctx.fillStyle = '#b98a5c'; ctx.fillRect(0, 230, W, H - 230);
      for (var i = 0; i < 16; i++) { ctx.fillStyle = i % 2 ? '#ad7f52' : '#b98a5c'; ctx.fillRect(i * 40, 230, 40, H - 230); }
      ctx.fillStyle = '#9ad0f5'; ctx.fillRect(250, 30, 140, 80); ctx.strokeStyle = '#1b1f3a'; ctx.lineWidth = 4; ctx.strokeRect(250, 30, 140, 80); ctx.beginPath(); ctx.moveTo(320, 30); ctx.lineTo(320, 110); ctx.stroke();
      function box(x, y, w, hh, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, hh); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, hh - 2); }
      // skrivbord + dator
      box(30, 190, 100, 14, '#8a5a2b'); box(40, 204, 10, 40, '#6b4423'); box(110, 204, 10, 40, '#6b4423'); box(62, 150, 46, 36, '#222'); box(66, 154, 38, 26, active(0, t) ? '#5fb7ff' : '#2b4a6b'); box(80, 186, 10, 4, '#444');
      // kaffebord
      box(170, 205, 70, 10, '#8a5a2b'); box(180, 215, 8, 30, '#6b4423'); box(222, 215, 8, 30, '#6b4423'); box(196, 190, 18, 15, '#fff'); box(214, 194, 5, 7, '#fff');
      if (active(1, t)) { ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(200, 175 - (t * 20) % 12, 3, 10); ctx.fillRect(207, 170 - (t * 24) % 12, 3, 10); }
      // bokhylla + fåtölj
      box(290, 70, 80, 160, '#7a4a24'); [0, 1, 2, 3].forEach(function (r) { ['#e55', '#5a5', '#55e', '#ec5', '#a5e'].forEach(function (c, k) { box(296 + k * 14, 78 + r * 38, 11, 30, c); }); });
      box(370, 190, 46, 40, '#c0464b');
      // TV
      box(430, 120, 90, 60, '#222'); box(436, 126, 78, 48, active(3, t) ? (Math.floor(t * 5) % 2 ? '#ff6fb5' : '#59c0ff') : '#333'); box(465, 180, 20, 30, '#444'); box(400, 220, 140, 14, '#7a4a24');
      // pingisbord
      box(530, 195, 100, 12, '#1f7a46'); box(578, 175, 4, 20, '#fff'); box(540, 207, 8, 36, '#555'); box(612, 207, 8, 36, '#555');
      if (active(4, t)) { var bx = 540 + (Math.abs(Math.sin(t * 5)) * 80); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, 170 + Math.abs(Math.sin(t * 10)) * -18, 5, 0, 7); ctx.fill(); }
      ctx.font = '18px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#000';
      ['💻', '☕', '📖', '📺', '🏓'].forEach(function (e, i) { ctx.fillText(e, STATIONS[i], 22); });
    }
    function active(st, t) { return cur && cur.act && cur.act.st === st && P.busy > 0; }

    function startLoop() {
      var ctx = cv.getContext('2d');
      K.loop(function (dt, t) {
        P.t += dt;
        var moving = Math.abs(P.x - P.tx) > 2;
        if (moving) { P.x += Math.sign(P.tx - P.x) * 190 * dt; if (Math.abs(P.x - P.tx) < 3) P.x = P.tx; }
        else if (P.busy > 0) { P.busy -= dt; if (P.busy <= 0) { next(); } }
        else if (queue.length && !cur) next();
        drawRoom(P.t);
        ctx.save();
        Chars.draw(ctx, 'pappa', P.x, 262, { walking: moving, pose: moving ? '' : P.pose, t: P.t, scale: 1.0 });
        ctx.restore();
        if (!moving && P.busy > 0 && P.emoji) { ctx.font = '30px system-ui'; ctx.textAlign = 'center'; ctx.fillText(P.emoji, P.x + 40, 150 + Math.sin(P.t * 4) * 4); }
        if (!moving && P.say) { ctx.font = 'bold 14px system-ui'; ctx.fillStyle = 'rgba(255,255,255,.92)'; var tw = ctx.measureText(P.say).width + 16; ctx.fillRect(K.clamp(P.x - tw / 2, 4, W - tw - 4), 38, tw, 24); ctx.fillStyle = '#1b1f3a'; ctx.fillText(P.say, K.clamp(P.x, tw / 2 + 4, W - tw / 2 - 4), 55); }
      });
    }
    function next() {
      cur = queue.shift();
      if (!cur) { playing = false; hl = null; P.busy = 0; P.say = ''; P.emoji = ''; P.tx = P.x; draw(); finishRun(); return; }
      hl = cur.id; vars = { kaffe: cur.kaffe, pepp: cur.pepp }; renderVars(); drawEditor();
      if (cur.act) { P.tx = STATIONS[cur.act.st]; P.pose = cur.act.pose; P.emoji = cur.act.emoji; P.say = cur.act.text; P.busy = 0.9; log.textContent += cur.act.text + ' (kaffe = ' + cur.kaffe + ', pepp = ' + cur.pepp + ')\n'; }
      else if (cur.set) { P.say = 'Kaffekoppen töms'; P.emoji = '🫗'; P.busy = 0.7; log.textContent += 'kaffe = 0\n'; }
      else { P.say = cur.cond ? 'Ja! kaffe > ' + cur.n : 'Nej, kaffe är inte > ' + cur.n; P.emoji = '❓'; P.busy = 0.7; log.textContent += 'om kaffe > ' + cur.n + ' …' + (cur.cond ? ' ja' : ' nej') + '\n'; }
      log.scrollTop = log.scrollHeight;
    }
    function finishRun() {
      var sim = simulate(prog, 60); var newly = 0;
      missions().forEach(function (m) { if (!missionsDone[m.id] && m.ok(sim)) { missionsDone[m.id] = true; newly++; } });
      renderMissions();
      resEl.textContent = '';
      var all = missions().every(function (m) { return missionsDone[m.id]; });
      if (all) { K.award('pappa'); resEl.appendChild(h('div', { class: 'okmsg', text: 'Pappa är fri från sin slinga! ⭐ Alla uppdrag klara.' })); var r = K.replik('Pappa'); if (r) resEl.appendChild(h('p', { class: 'chip', text: '💬 Pappa: ' + r })); resEl.appendChild(h('div', { class: 'row center' }, h('button', { class: 'btn green', text: 'Till kartan ▶', onclick: function () { K.go('hub'); } }))); }
      else if (sim.maxK > 3) resEl.appendChild(h('div', { class: 'err', text: 'Hoppsan – Pappa drack ' + sim.maxK + ' koppar kaffe i rad! Använd ❓ om kaffe > 2 och nollställ med 📦 sätt kaffe till 0.' }));
      else resEl.appendChild(h('div', { class: 'muted', text: newly ? 'Nytt uppdrag klart! Fortsätt bygga.' : 'Inget nytt uppdrag klart – bygg ut programmet och kör igen.' }));
    }
    function run() {
      if (playing) return; var sim = simulate(prog, 14);
      if (!sim.ev.length) { resEl.textContent = ''; resEl.appendChild(h('div', { class: 'err', text: 'Programmet är tomt – lägg till block i slingan!' })); return; }
      runs++; playing = true; log.textContent = ''; queue = sim.ev.slice(); vars = { kaffe: 0, pepp: 0 }; renderVars(); cur = null; P.busy = 0; resEl.textContent = '';
      if (runs >= 2 && !missions().every(function (m) { return missionsDone[m.id]; })) solveBtn.style.display = '';
    }
    function solve() {
      if (playing) return; target = null;
      var iff = node('if', null, 2); iff.kids = [node('act', 'pingis'), node('set')];
      prog = [node('act', 'kaffe'), node('act', 'jobba'), node('act', 'saga'), iff, node('act', 'tv')]; draw();
    }
    var solveBtn = h('button', { class: 'btn grey small', style: 'display:none', text: '💡 Visa en lösning', onclick: solve });
    var runBtn = h('button', { class: 'btn green', text: '▶ Kör programmet', onclick: run });
    var resetBtn = h('button', { class: 'btn grey small', text: 'Börja om', onclick: function () { if (playing) return; prog = [node('act', 'kaffe'), node('act', 'jobba')]; target = null; draw(); } });

    Farbror.set({ title: 'Pappas slinga', greeting: 'Pappa sitter fast: kaffe, dator, kaffe, dator… Hjälp honom!',
      hints: ['Tryck på ett block i paletten för att lägga till det i slingan. Ordningen är viktig – det är en SEKVENS.', 'Tryck på ❓ om-blocket och sedan på blocken som ska hända INUTI det. Tryck på talet för att ändra det.', 'Variabeln kaffe ökar för varje kopp. Villkoret: om kaffe > 2 då spela pingis och sätt kaffe till 0.', 'Tryck på Kör ▶ efter varje ändring – uppdragen bockas av när det funkar.'],
      code: function () { return genAll(prog); } });

    main.appendChild(h('div', { class: 'card' }, h('h2', { text: '☕ Pappa i slingan' }),
      K.say('pappa', 'Jag är fast i en slinga: kaffe, jobba, kaffe, jobba… Kan du lära mig något nytt?'),
      h('p', { class: 'muted', text: 'Bygg om Pappas slinga med block. Slingan körs om och om igen – “för alltid”.' }),
      cv, varsEl,
      h('h3', { text: 'Uppdrag' }), missEl,
      h('h3', { text: 'Block att välja bland' }), paletteEl,
      h('h3', { text: 'Pappas program' }), progEl,
      h('div', { class: 'row', style: 'margin-top:.6rem' }, runBtn, resetBtn, solveBtn), resEl,
      h('h3', { text: 'Vad händer?' }), log));
    renderMissions(); renderVars(); drawPalette(); draw(); startLoop();
    if (K.state.ext && K.state.ext.aktiviteter.length) main.firstChild.appendChild(h('p', { class: 'okmsg', text: '🧩 Pappas egna aktiviteter finns bland blocken (turkosa).' }));
  };
  K.pappaSim = { simulate: simulate, gen: genAll, node: node };
})(window);
