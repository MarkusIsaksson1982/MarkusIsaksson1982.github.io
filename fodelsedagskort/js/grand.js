/* Farfar skapar musik, Farmor pysslar hemma: fri text → skript → animation → minispel. */
(function (root) {
  'use strict';
  var h = K.h, W = 640, H = 300;
  var COND = { regnar: '☔ Det regnar', trott: '😴 Trött', solen: '☀️ Solen skiner', hungrig: '🍽️ Hungrig', kallt: '🥶 Kallt', varmt: '🥵 Varmt' };
  var POSE = { gå: 'walk', hoppa: 'jump', dansa: 'dance', vinka: 'wave', sova: 'sleep', skratta: 'cheer', sjunga: 'cheer', cykla: 'work', musik: 'cheer', pyssla: 'work', klippa: 'work', limma: 'work', måla: 'work', dekorera: 'work', sticka: 'work' };
  function actInfo(id) { var a = Wish.ACTIONS.filter(function (x) { return x.id === id; })[0]; return a || { id: id, label: id, emoji: '✨' }; }

  var MUSIK_CODE = [{ titel: 'Spela en rytm-slinga', note: 'En SLINGA upprepar samma takter om och om igen. Varje slag kan ha ett VILLKOR: om den rutan är på, spela ljudet.',
    block: 'för alltid\n  upprepa 8 gånger\n    om <trumma på det här slaget> då\n      spela trumma\n    om <klapp på det här slaget> då\n      spela klapp\n    vänta 0,25 sekunder',
    lua: 'local trumma = {true, false, false, false, true, false, false, false}\nlocal klapp  = {false, false, true, false, false, false, true, false}\n\nlocal function spela(namn)\n  print("Farfar spelar " .. namn)\nend\n\nfor varv = 1, 2 do          -- "för alltid" skulle aldrig ta slut, så här blir det 2 varv\n  for steg = 1, 8 do\n    if trumma[steg] then spela("trumma") end\n    if klapp[steg] then spela("klapp") end\n  end\nend',
    luau: 'local trumma = {true, false, false, false, true, false, false, false}\nlocal klapp  = {false, false, true, false, false, false, true, false}\nlocal trumLjud = workspace.Farfar:WaitForChild("Trumma")\nlocal klappLjud = workspace.Farfar:WaitForChild("Klapp")\n\nwhile true do   -- för alltid\n\tfor steg = 1, 8 do\n\t\tif trumma[steg] then trumLjud:Play() end\n\t\tif klapp[steg] then klappLjud:Play() end\n\t\ttask.wait(0.25)\n\tend\nend' }];

  var PYSSEL_CODE = [{ titel: 'Pyssla i rätt ordning', note: 'En SEKVENS: blocken körs uppifrån och ner. Ordningen spelar roll, precis som när man pysslar!',
    block: 'klipp ut bitarna\nvänta 1 sekunder\nvik pappret\nvänta 1 sekunder\nlimma ihop\nvänta 1 sekunder\nfäst stjärnan',
    lua: 'print("Farmor klipper ut bitarna")\nprint("Farmor viker pappret")\nprint("Farmor limmar ihop")\nprint("Farmor fäster stjärnan")   -- i vanlig Lua går det direkt; i Luau lägger vi till task.wait',
    luau: 'print("Farmor klipper ut bitarna")\ntask.wait(1)\nprint("Farmor viker pappret")\ntask.wait(1)\nprint("Farmor limmar ihop")\ntask.wait(1)\nprint("Farmor fäster stjärnan")' }];

  /* ---- inredning ---- */
  function windowWeather(ctx, x, y, w, hh, t, conds, playing) {
    var sky = (conds.regnar && playing) ? '#9aa7b5' : '#8fd3ff';
    ctx.fillStyle = sky; ctx.fillRect(x, y, w, hh);
    ctx.strokeStyle = '#1b1f3a'; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, hh);
    ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + hh); ctx.moveTo(x, y + hh / 2); ctx.lineTo(x + w, y + hh / 2); ctx.stroke();
    if (conds.solen && playing) { ctx.font = '22px system-ui'; ctx.textAlign = 'center'; ctx.fillText('☀️', x + w * 0.72, y + 28); }
    if (conds.regnar && playing) {
      ctx.strokeStyle = '#3a78c9'; ctx.lineWidth = 1.5;
      for (var i = 0; i < 10; i++) {
        var rx = x + 6 + ((i * 17 + t * 30) % (w - 12)), ry = y + 4 + ((i * 13 + t * 180) % (hh - 8));
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 2, ry + 8); ctx.stroke();
      }
    }
  }
  function drawMusicRoom(ctx, t) {
    ctx.fillStyle = '#f3e2c4'; ctx.fillRect(0, 0, W, 230);
    ctx.fillStyle = '#b08968'; ctx.fillRect(0, 230, W, 70);
    for (var i = 0; i < 16; i++) { ctx.fillStyle = i % 2 ? '#9a7349' : '#b08968'; ctx.fillRect(i * 40, 230, 40, 70); }
    windowWeather(ctx, 40, 58, 100, 70, t, drawMusicRoom.conds || {}, drawMusicRoom.playing);
    function box(x, y, w, hh, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, hh); ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, hh - 2); }
    // piano
    box(400, 175, 200, 55, '#1b1b1b');
    for (var k = 0; k < 14; k++) { box(408 + k * 13, 182, 11, 36, '#f7f4ea'); }
    for (k = 0; k < 10; k++) { if (k % 7 !== 2 && k % 7 !== 6) box(416 + k * 13, 182, 8, 22, '#111'); }
    box(470, 150, 60, 26, '#1b1b1b'); // lock
    // gitarr på väggen
    box(250, 50, 16, 70, '#c47a3a'); box(246, 115, 24, 36, '#c47a3a');
    ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.arc(258, 133, 8, 0, 7); ctx.fill();
    // högtalare
    box(580, 80, 40, 70, '#3d3d44'); box(590, 92, 20, 20, '#222'); box(590, 118, 20, 20, '#222');
    // notställ
    box(360, 160, 30, 70, '#7a4a24'); box(340, 150, 70, 12, '#7a4a24');
    ctx.font = '18px system-ui'; ctx.textAlign = 'center'; ctx.fillText('🎼', 375, 148);
  }
  function drawCraftRoom(ctx, t) {
    ctx.fillStyle = '#f7efe3'; ctx.fillRect(0, 0, W, 230);
    ctx.fillStyle = '#d9c4a0'; ctx.fillRect(0, 230, W, 70);
    for (var i = 0; i < 16; i++) { ctx.fillStyle = i % 2 ? '#cbb48a' : '#d9c4a0'; ctx.fillRect(i * 40, 230, 40, 70); }
    windowWeather(ctx, 500, 28, 110, 80, t, drawCraftRoom.conds || {}, drawCraftRoom.playing);
    function box(x, y, w, hh, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, hh); ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, hh - 2); }
    // hylla med garn
    box(30, 40, 160, 12, '#7a4a24');
    box(40, 16, 22, 24, '#c0464b'); box(70, 10, 22, 30, '#3b8a45'); box(100, 18, 22, 22, '#3b6fd4'); box(130, 12, 22, 28, '#f2a31b');
    // bord
    box(200, 200, 280, 16, '#8a5a2b'); box(220, 216, 14, 50, '#6b4423'); box(446, 216, 14, 50, '#6b4423');
    // papper + sax + lim på bordet
    box(250, 168, 70, 32, '#fff'); box(340, 176, 28, 16, '#8e93b5');
    ctx.font = '20px system-ui'; ctx.textAlign = 'center'; ctx.fillText('✂️', 400, 192); ctx.fillText('🧴', 440, 192);
    // lampa
    box(300, 40, 10, 40, '#555'); box(280, 78, 50, 10, '#f4d35e');
    ctx.fillStyle = 'rgba(244,211,94,.25)'; ctx.fillRect(250, 88, 110, 110);
  }
  function drawCardCraft(ctx, stage, t) {
    // stage 0 empty table, 1 cut pieces, 2 folded, 3 glued, 4 star
    function box(x, y, w, hh, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, hh); ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, hh - 2); }
    box(230, 70, 180, 110, '#fff');
    if (stage >= 1) {
      box(250, 90, 50, 40, '#ffd6e0'); box(320, 90, 50, 40, '#d6ecff'); box(280, 130, 60, 30, '#fff3b0');
    }
    if (stage >= 2) {
      ctx.fillStyle = '#fff'; ctx.fillRect(250, 90, 140, 70);
      ctx.fillStyle = '#ffd6e0'; ctx.fillRect(250, 90, 70, 70);
      ctx.strokeStyle = '#1b1f3a'; ctx.lineWidth = 2; ctx.strokeRect(250, 90, 140, 70);
      ctx.beginPath(); ctx.moveTo(320, 90); ctx.lineTo(320, 160); ctx.stroke();
    }
    if (stage >= 3) {
      ctx.fillStyle = '#ffd6e0'; ctx.fillRect(250, 90, 140, 70);
      ctx.fillStyle = '#fff'; ctx.fillRect(262, 102, 116, 46);
      ctx.strokeStyle = '#1b1f3a'; ctx.strokeRect(250, 90, 140, 70);
      ctx.font = 'bold 16px system-ui'; ctx.fillStyle = '#1b1f3a'; ctx.textAlign = 'center'; ctx.fillText('Grattis!', 320, 130);
    }
    if (stage >= 4) {
      ctx.font = '28px system-ui'; ctx.textAlign = 'center'; ctx.fillText('⭐', 320, 88 + Math.sin(t * 4) * 3);
    }
  }

  /* ---- Farfars rytm-slinga (WebAudio, startar bara vid tryck) ---- */
  var NOTES = [261.63, 293.66, 329.63, 392.00, 523.25, 392.00, 329.63, 293.66];
  var ROWS = [
    { id: 'trumma', label: '🥁 Trumma', color: '#c0392b' },
    { id: 'klapp', label: '👏 Klapp', color: '#d68910' },
    { id: 'bjallra', label: '🔔 Bjällra', color: '#1abc9c' },
    { id: 'ton', label: '🎹 Ton', color: '#8e44ad' }
  ];
  var TARGET = { trumma: [1, 0, 0, 0, 1, 0, 0, 0], klapp: [0, 0, 1, 0, 0, 0, 1, 0], bjallra: [1, 0, 1, 0, 1, 0, 1, 0], ton: [1, 0, 0, 1, 0, 0, 1, 0] };
  var STEPS = 8, BEAT = 0.22;

  function makeAudio() {
    var A = { ctx: null, master: null, muted: false };
    A.ensure = function () {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      if (!A.ctx) {
        A.ctx = new AC();
        A.master = A.ctx.createGain();
        A.master.gain.value = A.muted ? 0 : 0.28;
        A.master.connect(A.ctx.destination);
      }
      if (A.ctx.state === 'suspended') A.ctx.resume();
      return true;
    };
    A.setMuted = function (m) { A.muted = m; if (A.master) A.master.gain.setValueAtTime(m ? 0 : 0.28, A.ctx ? A.ctx.currentTime : 0); };
    A.beep = function (freq, dur, type, t0, vol, slide) {
      if (!A.ctx) return;
      var o = A.ctx.createOscillator(), g = A.ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t0);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(A.master);
      o.start(t0); o.stop(t0 + dur + 0.03);
    };
    A.noise = function (t0, dur, hp) {
      if (!A.ctx) return;
      var n = Math.max(1, Math.floor(A.ctx.sampleRate * dur)), buf = A.ctx.createBuffer(1, n, A.ctx.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      var src = A.ctx.createBufferSource(); src.buffer = buf;
      var f = A.ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 1000;
      var g = A.ctx.createGain(); g.gain.setValueAtTime(0.35, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(f); f.connect(g); g.connect(A.master);
      src.start(t0); src.stop(t0 + dur);
    };
    A.hit = function (row, step, t0) {
      if (row === 'trumma') A.beep(140, 0.14, 'sine', t0, 0.4, 45);
      else if (row === 'klapp') A.noise(t0, 0.09, 900);
      else if (row === 'bjallra') { A.beep(880, 0.18, 'sine', t0, 0.16); A.beep(1320, 0.12, 'sine', t0, 0.1); }
      else A.beep(NOTES[step], 0.2, 'triangle', t0, 0.18);
    };
    A.close = function () { if (A.ctx) { try { A.ctx.close(); } catch (e) { } A.ctx = null; A.master = null; } };
    return A;
  }

  function eqGrid(a, b) { return ROWS.every(function (r) { return a[r.id].every(function (v, i) { return !!v === !!b[r.id][i]; }); }); }
  function cloneTarget() { var g = {}; ROWS.forEach(function (r) { g[r.id] = TARGET[r.id].slice(); }); return g; }
  function emptyGrid() { var g = {}; ROWS.forEach(function (r) { g[r.id] = [0, 0, 0, 0, 0, 0, 0, 0]; }); return g; }

  function musicGame(host, onWin) {
    var grid = emptyGrid(), audio = makeAudio(), step = -1, playing = false, tries = 0, done = false, anim = null;
    var cv = K.canvas(W, H), status = h('div', { class: 'muted', role: 'status', text: 'Kopiera Farfars favoritrytm och tryck på Spela. Ljudet startar när du trycker.' });
    var seq = h('div', { class: 'seq', 'aria-label': 'Rytmsevensare med 4 instrument och 8 slag' });
    var tgt = h('div', { class: 'seq target-seq', 'aria-hidden': 'true' });
    var muteBtn = h('button', { class: 'btn grey small', type: 'button', text: '🔇 Ljud av', 'aria-pressed': 'false' });
    var playBtn = h('button', { class: 'btn green', type: 'button', text: '▶ Spela slingan' });
    var clearBtn = h('button', { class: 'btn grey small', type: 'button', text: 'Rensa' });
    var hintBtn = h('button', { class: 'btn link', type: 'button', text: 'Visa Farfars rytm', style: 'display:none' });

    function renderGrid(el, data, interactive) {
      el.textContent = '';
      ROWS.forEach(function (r) {
        var row = h('div', { class: 'seq-row' }, h('div', { class: 'seq-lab', text: r.label }));
        for (var i = 0; i < STEPS; i++) {
          (function (id, i) {
            var on = !!data[id][i];
            var cell = h('button', { class: 'seq-cell' + (on ? ' on' : '') + (step === i ? ' play' : ''), type: 'button', 'data-row': id, 'data-step': String(i), 'aria-label': r.label + ' slag ' + (i + 1) + (on ? ', på' : ', av'), 'aria-pressed': interactive ? String(on) : undefined, disabled: interactive ? undefined : true, style: on ? ('background:' + r.color) : '' });
            if (interactive) cell.addEventListener('click', function () { if (playing || done) return; grid[id][i] = grid[id][i] ? 0 : 1; renderAll(); });
            row.appendChild(cell);
          })(r.id, i);
        }
        el.appendChild(row);
      });
    }
    function renderAll() { renderGrid(seq, grid, true); renderGrid(tgt, TARGET, false); }

    function drawFarfar(t) {
      var ctx = cv.getContext('2d');
      drawMusicRoom.conds = {}; drawMusicRoom.playing = true; drawMusicRoom(ctx, t);
      Chars.draw(ctx, 'farfar', 300, 265, { pose: playing ? 'cheer' : 'work', t: t, scale: 1.15 });
      for (var i = 0; i < STEPS; i++) {
        var x = 40 + i * 72, on = step === i;
        ctx.fillStyle = on ? '#ffbf00' : '#fff';
        ctx.strokeStyle = '#1b1f3a'; ctx.lineWidth = 3;
        ctx.fillRect(x, 16, 56, 22); ctx.strokeRect(x, 16, 56, 22);
        ctx.fillStyle = '#1b1f3a'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), x + 28, 32);
        if (on) {
          ctx.font = '22px system-ui';
          ROWS.forEach(function (r, ri) { if (grid[r.id][i]) ctx.fillText(r.label.slice(0, 2), x + 28, 70 + ri * 20); });
        }
      }
    }

    function stopAnim() { if (anim) { anim.stop(); anim = null; } playing = false; step = -1; renderAll(); }
    K.cleanups.push(function () { stopAnim(); audio.close(); });

    function play() {
      if (playing || done) return;
      audio.ensure();
      var ok = eqGrid(grid, TARGET);
      playing = true; playBtn.disabled = true;
      var start = audio.ctx ? audio.ctx.currentTime + 0.05 : 0;
      if (audio.ctx) {
        for (var v = 0; v < 2; v++) for (var i = 0; i < STEPS; i++) {
          var t0 = start + (v * STEPS + i) * BEAT;
          ROWS.forEach(function (r) { if (grid[r.id][i]) audio.hit(r.id, i, t0); });
        }
      }
      var elapsed = 0;
      anim = K.loop(function (dt, t) {
        elapsed += dt; step = Math.floor(elapsed / BEAT) % STEPS; renderAll(); drawFarfar(t);
        if (elapsed >= BEAT * STEPS * 2) {
          stopAnim(); playBtn.disabled = false; drawFarfar(t);
          if (ok) { done = true; playBtn.disabled = true; status.className = 'okmsg'; status.textContent = 'Vilken hit, Farfar! 🎵 Slingan spelade din rytm två gånger.'; onWin(); }
          else { tries++; status.className = 'err'; status.textContent = 'Nästan! Jämför med Farfars mönster ovanför och prova igen.'; if (tries >= 2) hintBtn.style.display = ''; }
        }
      });
    }

    muteBtn.addEventListener('click', function () {
      audio.setMuted(!audio.muted);
      muteBtn.textContent = audio.muted ? '🔊 Ljud på' : '🔇 Ljud av';
      muteBtn.setAttribute('aria-pressed', String(audio.muted));
    });
    playBtn.addEventListener('click', play);
    clearBtn.addEventListener('click', function () { if (playing || done) return; grid = emptyGrid(); renderAll(); });
    hintBtn.addEventListener('click', function () { if (playing || done) return; grid = cloneTarget(); renderAll(); });

    K.dbg = K.dbg || {};
    K.dbg.music = { grid: grid, target: TARGET, fillTarget: function () { grid = cloneTarget(); renderAll(); K.dbg.music.grid = grid; }, muted: function () { return audio.muted; } };

    renderAll();
    drawFarfar(0);
    host.appendChild(h('p', { text: 'Varje kolumn är ett slag i takten. En slinga spelar samma 8 slag om och om igen – precis som `för alltid` i Scratch eller `while true` i Luau.' }));
    host.appendChild(h('div', { class: 'muted', style: 'font-weight:800;margin:.3rem 0 .15rem', text: 'Farfars favoritrytm (kopiera den):' }));
    host.appendChild(tgt);
    host.appendChild(h('div', { class: 'muted', style: 'font-weight:800;margin:.5rem 0 .15rem', text: 'Din rytm:' }));
    host.appendChild(seq);
    host.appendChild(cv);
    host.appendChild(status);
    host.appendChild(h('div', { class: 'row', style: 'margin-top:.6rem' }, playBtn, muteBtn, clearBtn, hintBtn));
  }

  function grand(who) {
    var cfg = who === 'farfar' ? {
      name: 'Farfar', icon: '🎼', ph: 'Farfar skapar musik och spelar piano tre gånger. Om solen skiner sjunger han.',
      game: 'Bygg en rytm-slinga', gcode: MUSIK_CODE,
      hints: ['Skriv vanliga meningar. Ord som “musik”, “piano”, “gitarr”, “sjunga”, “dansa” och “tre gånger” känner jag igen.', 'Skriv “tre gånger” för en slinga, “hela tiden” för en oändlig slinga och “om solen skiner …” för ett villkor.', 'Efteråt får du bygga Farfars rytm: en slinga som upprepar 8 slag. Ljudet startar bara när du trycker på Spela.'],
      greet: 'Jag skapar musik! Berätta vad jag ska göra – och sen får du bygga en rytm med mig.'
    } : {
      name: 'Farmor', icon: '✂️', ph: 'Farmor pysslar hemma: hon klipper, limmar och målar tre gånger. Om det är kallt stickar hon.',
      game: 'Pyssla ett födelsedagskort', gcode: PYSSEL_CODE,
      hints: ['Skriv vanliga meningar. Ord som “pyssla”, “klippa”, “limma”, “måla”, “sticka” och “tre gånger” känner jag igen.', 'Skriv “tre gånger” för en slinga, “hela tiden” för en oändlig slinga och “om det är kallt …” för ett villkor.', 'Efteråt får du hjälpa till vid pysselbordet. Ordningen spelar roll – precis som i kod.'],
      greet: 'Jag pysslar hemma idag! Berätta vad jag ska göra – och sen får du hjälpa till vid pysselbordet.'
    };
    return function (main) {
      var script = null, conds = {}, played = false, gameDone = false, wishDone = false, stageLoop = null;
      var ta = h('textarea', { id: 'wish', maxlength: '400', placeholder: cfg.ph, 'aria-label': 'Beskriv vad ' + cfg.name + ' ska göra' });
      ta.value = K.state.wishes[who] || '';
      var stageBox = h('div'), gameBox = h('div'), starBox = h('div');
      function codeFn() {
        var list = [];
        if (script) list.push({ titel: cfg.name + 's önskan', note: 'Så här skulle din text bli till kod.', block: Wish.toBlocks(script), lua: Wish.toLua(script, cfg.name), luau: Wish.toLuau(script, cfg.name) });
        return list.concat(gameDone || gameBox.firstChild ? cfg.gcode : []);
      }
      Farbror.set({ title: cfg.name + 's uppdrag', greeting: cfg.greet, hints: cfg.hints, code: codeFn });

      function showScript() {
        if (stageLoop) stageLoop.stop();
        stageBox.textContent = ''; wishDone = true;
        var cv = K.canvas(W, H), narr = h('ol'), cnd = h('div', { class: 'row' }), log = h('div', { class: 'log', 'aria-live': 'polite' });
        (script.conds || []).forEach(function (c) { conds[c] = true; var cb = h('input', { type: 'checkbox', checked: true, id: 'c_' + c }); cb.addEventListener('change', function () { conds[c] = cb.checked; }); cnd.appendChild(h('label', { class: 'chip', for: 'c_' + c }, cb, ' ' + (COND[c] || c))); });
        Wish.describe(script).forEach(function (t) { narr.appendChild(h('li', { text: t })); });
        var P = { x: 140, tx: 140, pose: '', emoji: '', say: '', busy: 0, walking: false, t: 0 };
        var q = [], playing = false;
        function expand(steps, out) {
          steps.forEach(function (st) {
            if (st.type === 'say') { out.push({ say: st.text, emoji: '💬', act: null }); return; }
            if (st.type === 'if') { var ok = !!conds[st.cond]; out.push({ say: ok ? 'Om ' + (COND[st.cond] || st.cond).replace(/^\S+\s/, '').toLowerCase() + ' – ja!' : 'Villkoret «' + st.cond + '» är nej – hoppar över.', emoji: '❓', act: null, cond: true }); if (ok) expand(st.then, out); return; }
            var n = st.times || 1; for (var i = 0; i < n; i++) out.push({ act: st.act });
          });
        }
        function build() {
          var body = []; expand(script.steps, body);
          var out = [];
          if (script.loop && script.loop.kind === 'forever') { for (var i = 0; i < 2; i++) out = out.concat(body); out.push({ say: '…och så fortsätter det för alltid ∞', emoji: '🔁', act: null }); }
          else if (script.loop && script.loop.kind === 'times') { for (var j = 0; j < Math.min(5, script.loop.n); j++) out = out.concat(body); }
          else out = body;
          return out.slice(0, 40);
        }
        var cur = null;
        function next() {
          cur = q.shift();
          if (!cur) { playing = false; P.say = ''; P.emoji = ''; P.pose = ''; P.walking = false; playBtn.disabled = false; if (!played) { played = true; K.toast('Så blev din text till ett program!'); } offerGame(); return; }
          if (cur.act) {
            var a = actInfo(cur.act); P.emoji = a.emoji; P.say = cfg.name + ' ' + (a.lua || a.label.toLowerCase()); P.pose = POSE[a.id] || 'work'; P.busy = 1.3; P.walking = a.id === 'gå';
            if (a.id === 'gå') P.tx = P.x > 420 ? 140 : P.x + 140;
            log.textContent += P.say + '\n';
          } else { P.say = cur.say; P.emoji = cur.emoji; P.pose = ''; P.busy = 1.2; P.walking = false; log.textContent += cur.say + '\n'; }
          log.scrollTop = log.scrollHeight;
        }
        var ctx = cv.getContext('2d');
        stageLoop = K.loop(function (dt) {
          P.t += dt;
          var moving = Math.abs(P.x - P.tx) > 2;
          if (moving) P.x += Math.sign(P.tx - P.x) * 100 * dt;
          if (playing) { if (!moving) { P.busy -= dt; if (P.busy <= 0) next(); } }
          var room = who === 'farfar' ? drawMusicRoom : drawCraftRoom;
          room.conds = conds; room.playing = playing;
          room(ctx, P.t);
          Chars.draw(ctx, who, P.x, 275, { walking: moving || P.walking, pose: P.pose === 'walk' ? '' : P.pose, t: P.t, scale: 1.15 });
          if (P.emoji && P.busy > 0) { ctx.font = '34px system-ui'; ctx.textAlign = 'center'; ctx.fillText(P.emoji, P.x + 50, 140 + Math.sin(P.t * 4) * 4); if (P.pose === 'sleep') ctx.fillText('💤', P.x - 40, 130); }
          if (P.say && P.busy > 0) { ctx.font = 'bold 15px system-ui'; ctx.textAlign = 'center'; var tw = ctx.measureText(P.say).width + 18, bx = K.clamp(P.x - tw / 2, 4, W - tw - 4); ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.fillRect(bx, 20, tw, 28); ctx.strokeStyle = '#1b1f3a'; ctx.strokeRect(bx, 20, tw, 28); ctx.fillStyle = '#1b1f3a'; ctx.fillText(P.say, bx + tw / 2, 40); }
        });
        function play() { if (playing) return; log.textContent = ''; q = build(); P.x = 140; P.tx = 140; playing = true; playBtn.disabled = true; next(); }
        var playBtn = h('button', { class: 'btn green', text: '▶ Kör programmet', onclick: play });
        stageBox.appendChild(h('div', { class: 'card' }, h('h2', { text: cfg.icon + ' ' + cfg.name + ' i aktion' }),
          h('p', { class: 'muted', text: 'Så här tolkade datorn din text (steg för steg):' }), narr,
          (script.conds || []).length ? h('div', {}, h('p', { class: 'muted', text: 'Villkor – bocka av eller på och kör igen:' }), cnd) : null,
          cv, h('div', { class: 'row', style: 'margin-top:.6rem' }, playBtn), h('h3', { text: 'Utskrift' }), log,
          h('p', { class: 'muted', text: 'Tips: tryck på Farbrors “Hur funkar koden?” för att se din text som Block, Lua och Luau.' })));
        Farbror.refresh(); setTimeout(play, 300);
      }
      function offerGame() {
        if (gameBox.firstChild) return;
        var el = h('div', { class: 'card' }, h('h2', { text: '🎮 Minispel: ' + cfg.game }));
        gameBox.appendChild(el);
        if (who === 'farfar') {
          musicGame(el, function () { gameDone = true; finish(); });
        } else {
          var cv = K.canvas(W, H), stage = 0;
          function paint(st, t) {
            drawCraftRoom.conds = {}; drawCraftRoom.playing = true; drawCraftRoom(cv.getContext('2d'), t || 0);
            drawCardCraft(cv.getContext('2d'), st, t || 0);
            Chars.draw(cv.getContext('2d'), 'farmor', 140, 270, { pose: 'work', t: t || 0.3, scale: 1.1 });
          }
          paint(0, 0);
          var pz = K.puzzle({ title: 'Pyssla ett födelsedagskort', goal: 'Lägg blocken i rätt ordning: klipp – vik – limma – fäst stjärnan. Ordningen spelar roll, precis som i ett program!',
            pool: [{ id: 'eat', label: '🍪 ät limmet', cls: 'lk' }, { id: 'glue', label: '🧴 limma ihop', cls: 'act' }, { id: 'cut', label: '✂️ klipp ut bitarna', cls: 'act' }, { id: 'star', label: '⭐ fäst stjärnan', cls: 'act' }, { id: 'fold', label: '📐 vik pappret', cls: 'act' }, { id: 'fire', label: '🔥 släng pysslet', cls: 'lk' }],
            solution: ['cut', 'fold', 'glue', 'star'], okText: 'Ett fint kort! ⭐',
            onRun: function (fin) {
              var i = 0; var iv = setInterval(function () { i++; paint(i, i); if (i >= 4) { clearInterval(iv); setTimeout(fin, 350); } }, 600);
              K.cleanups.push(function () { clearInterval(iv); });
            },
            onSolved: function () { gameDone = true; finish(); } });
          el.appendChild(h('p', { text: 'Hjälp Farmor vid pysselbordet hemma. Ett program är som ett pyssel: gör stegen i rätt följd, annars blir det fel.' }));
          el.appendChild(cv); el.appendChild(pz.el);
        }
        Farbror.set({ title: cfg.game, greeting: who === 'farfar' ? 'Kopiera rytmen och tryck på Spela – slingan kör samma 8 slag om och om igen!' : 'Ordningen är viktig när man pysslar. Och i kod!',
          hints: who === 'farfar' ? ['Varje kolumn är ett slag. Den gula listen visar var i slingan du är.', 'Ljudet skapas i webbläsaren och startar bara när du trycker på Spela. Använd 🔇 om du vill ha det tyst.', 'Efter två försök kan du visa Farfars rytm och spela den.'] : ['Man måste klippa bitarna innan man viker dem.', 'Först vika, sedan limma – inte tvärtom. Stjärnan kommer sist.'],
          code: function () { return codeFn(); }, keepCode: true });
        el.scrollIntoView && el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
      function finish() {
        if (!wishDone || !gameDone) return;
        K.award(who); starBox.textContent = '';
        var r = K.replik(cfg.name);
        var line = who === 'farfar' ? 'Vilken konsert! Nu kan jag programmera också.' : 'Vilket fint pyssel! Nu kan jag programmera också.';
        starBox.appendChild(h('div', { class: 'card' }, h('h2', { text: '⭐ ' + cfg.name + '-stjärnan!' }), K.say(who, line), r ? h('p', { class: 'chip', text: '💬 ' + cfg.name + ': ' + r }) : null,
          h('div', { class: 'row center' }, h('button', { class: 'btn green', text: 'Till kartan ▶', onclick: function () { K.go('hub'); } }))));
        starBox.scrollIntoView && starBox.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
      var go = h('button', { class: 'btn green', text: 'Visa vad ' + cfg.name + ' gör ▶', onclick: function () {
        var txt = ta.value.trim().slice(0, 400); K.state.wishes[who] = txt; K.save();
        script = Wish.parse(txt || cfg.ph, cfg.name); showScript(); } });
      var ex = h('button', { class: 'btn link', text: 'Använd ett exempel', onclick: function () { ta.value = cfg.ph; } });
      main.appendChild(h('div', { class: 'card' }, h('h2', { text: cfg.icon + ' ' + cfg.name }), K.say(who, cfg.greet),
        h('label', { class: 'f', for: 'wish', text: 'Beskriv vad ' + cfg.name + ' ska göra:' }), ta,
        h('p', { class: 'muted', text: 'Texten sparas bara i den här webbläsaren (localStorage). Ingen AI – datorn letar efter nyckelord som “musik”, “pyssla”, “klippa”, “tre gånger” och “om det regnar”.' }),
        h('div', { class: 'row' }, go, ex)));
      main.appendChild(stageBox); main.appendChild(gameBox); main.appendChild(starBox);
    };
  }
  K.grandCode = { musik: MUSIK_CODE, pyssel: PYSSEL_CODE };
  K.screens.farfar = grand('farfar'); K.screens.farmor = grand('farmor');
})(window);
