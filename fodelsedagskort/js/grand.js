/* Farfar och Farmor: beskriv med egna ord -> skript -> animation -> litet spel. */
(function (root) {
  'use strict';
  var h = K.h, W = 640, H = 300;
  var COND = { regnar: '☔ Det regnar', trott: '😴 Trött', solen: '☀️ Solen skiner', hungrig: '🍽️ Hungrig', kallt: '🥶 Kallt', varmt: '🥵 Varmt' };
  var POSE = { gå: 'walk', hoppa: 'jump', dansa: 'dance', vinka: 'wave', sova: 'sleep', skratta: 'cheer', sjunga: 'cheer', cykla: 'work' };
  function actInfo(id) { var a = Wish.ACTIONS.filter(function (x) { return x.id === id; })[0]; return a || { id: id, label: id, emoji: '✨' }; }

  /* ---- minispel: Farfars fiskedamm ---- */
  var FISK_CODE = [{ titel: 'Fånga fisk', note: 'En HÄNDELSE (klick) ändrar en VARIABEL (fångst). Ett VILLKOR kollar målet.',
    block: 'sätt [fångst] till 0\nnär [fisken] klickas\n  ändra [fångst] med 1\n  om <(fångst) = 5> då\n    säg [Grattis! Nu har Farfar middag.]',
    lua: 'local fangst = 0\n\nfunction love.mousepressed(mx, my, knapp)   -- händelse: musklick\n  if traffadFisk(mx, my) then             -- din egen funktion\n    fangst = fangst + 1\n  end\n  if fangst == 5 then\n    print("Grattis! Nu har Farfar middag.")\n  end\nend',
    luau: 'local fangst = 0\n\nfor _, fisk in workspace.Fiskar:GetChildren() do\n\tfisk.ClickDetector.MouseClick:Connect(function()\n\t\tfangst += 1\n\t\tfisk:Destroy()\n\t\tif fangst == 5 then\n\t\t\tprint("Grattis! Nu har Farfar middag.")\n\t\tend\n\tend)\nend' }];
  var BAKA_CODE = [{ titel: 'Baka i rätt ordning', note: 'En SEKVENS: blocken körs uppifrån och ner. Ordningen spelar roll!',
    block: 'säg [Jag blandar degen]\nvänta 1 sekunder\nsäg [Nu får degen jäsa]\nvänta 2 sekunder\nsäg [In i ugnen!]\nvänta 2 sekunder\nsäg [Fika!]',
    lua: 'print("Jag blandar degen")\nprint("Nu får degen jäsa")\nprint("In i ugnen!")\nprint("Fika!")   -- i vanlig Lua går det direkt; i Luau lägger vi till task.wait',
    luau: 'print("Jag blandar degen")\ntask.wait(1)\nprint("Nu får degen jäsa")\ntask.wait(2)\nprint("In i ugnen!")\ntask.wait(2)\nprint("Fika!")' }];

  function fishGame(cv, o) {
    var ctx = cv.getContext('2d'), r = K.rng(5);
    var s = { t: 0, fish: [], next: 0.4, score: 0, done: false, floats: [] };
    K.dbg = K.dbg || {}; K.dbg.fish = s;
    cv.addEventListener('pointerdown', function (e) {
      if (s.done) return; var p = K.canvasXY(cv, e);
      for (var i = s.fish.length - 1; i >= 0; i--) {
        var f = s.fish[i];
        if (Math.abs(p.x - f.x) < 42 && Math.abs(p.y - f.y) < 36) {
          if (f.boot) { s.score = Math.max(0, s.score - 1); s.floats.push({ x: f.x, y: f.y, t: 0, text: '−1 (stövel!)', c: '#c0392b' }); }
          else { s.score++; s.floats.push({ x: f.x, y: f.y, t: 0, text: '+1', c: '#157f2e' }); }
          s.fish.splice(i, 1);
          if (s.score >= 5) { s.done = true; o.onEnd(); }
          break;
        }
      }
    });
    var loop = K.loop(function (dt) {
      s.t += dt; if (!s.done) {
        s.next -= dt;
        if (s.next <= 0 && s.fish.length < 5) { s.next = 0.9 + r() * 0.9; var dir = r() < 0.5 ? 1 : -1; s.fish.push({ x: dir > 0 ? -30 : W + 30, y: 120 + r() * 150, v: dir * (50 + r() * 70), boot: r() < 0.18, e: ['🐟', '🐠', '🐡'][Math.floor(r() * 3)] }); }
        s.fish.forEach(function (f) { f.x += f.v * dt; }); s.fish = s.fish.filter(function (f) { return f.x > -60 && f.x < W + 60; });
        s.floats.forEach(function (f) { f.t += dt; }); s.floats = s.floats.filter(function (f) { return f.t < 1; });
        o.onTick(s.score);
      }
      var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fd3ff'); g.addColorStop(.38, '#d6efff'); g.addColorStop(.38, '#2f8fd8'); g.addColorStop(1, '#1d5fa3');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#8a5a2b'; ctx.fillRect(0, 100, 200, 12); ctx.strokeStyle = '#1b1f3a'; ctx.lineWidth = 3; ctx.strokeRect(0, 100, 200, 12); ctx.fillRect(10, 112, 8, 28);
      Chars.draw(ctx, 'farfar', 120, 100, { pose: 'work', t: s.t, scale: 0.9 });
      ctx.strokeStyle = '#1b1f3a'; ctx.beginPath(); ctx.moveTo(170, 50); ctx.lineTo(230, 120 + Math.sin(s.t * 2) * 4); ctx.stroke();
      ctx.font = '30px system-ui'; ctx.textAlign = 'center';
      s.fish.forEach(function (f) { ctx.save(); ctx.translate(f.x, f.y); if (f.v > 0) ctx.scale(-1, 1); ctx.fillText(f.boot ? '👢' : f.e, 0, 10); ctx.restore(); });
      s.floats.forEach(function (f) { ctx.font = 'bold 20px system-ui'; ctx.fillStyle = f.c; ctx.fillText(f.text, f.x, f.y - f.t * 40); ctx.font = '30px system-ui'; });
    });
    return { stop: loop.stop };
  }

  function grand(who) {
    var cfg = who === 'farfar' ? {
      name: 'Farfar', icon: '🎣', ph: 'Farfar ska gå till sjön, fiska tre gånger och sedan ta en tupplur. Om det regnar läser han en bok.',
      game: 'Fånga fisk', gcode: FISK_CODE
    } : { name: 'Farmor', icon: '🧁', ph: 'Farmor bakar kanelbullar, dricker kaffe och stickar en halsduk. Hon gör det hela tiden!', game: 'Baka kanelbullar', gcode: BAKA_CODE };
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
      Farbror.set({ title: cfg.name + 's uppdrag', greeting: 'Skriv med egna ord vad ' + cfg.name + ' ska göra. Jag översätter det till kod!',
        hints: ['Skriv helt vanliga meningar. Ord som “fiska”, “baka”, “dansa”, “läsa” och “sova” känner jag igen.', 'Skriv “tre gånger” för att få en slinga, “hela tiden” för en oändlig slinga och “om det regnar …” för ett villkor.', 'Det är bara nyckelord – ingen AI. Datorn gör precis vad texten säger.'], code: codeFn });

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
          var g = ctx.createLinearGradient(0, 0, 0, 220); g.addColorStop(0, conds.regnar && playing ? '#9aa7b5' : '#8fd3ff'); g.addColorStop(1, '#e6f6ff'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 230);
          ctx.fillStyle = '#58b447'; ctx.fillRect(0, 230, W, 70); ctx.fillStyle = '#d2ac72'; ctx.fillRect(0, 262, W, 14);
          K.bg.tree(ctx, 560, 235, 1.4, 0); K.bg.tree(ctx, 600, 232, 1, 1);
          ctx.fillStyle = '#c0464b'; ctx.fillRect(40, 130, 80, 100); ctx.fillStyle = '#7a4a24'; ctx.fillRect(30, 110, 100, 22); ctx.fillStyle = '#9ad0f5'; ctx.fillRect(60, 160, 24, 24); ctx.strokeStyle = '#1b1f3a'; ctx.lineWidth = 3; ctx.strokeRect(40, 130, 80, 100);
          if (conds.solen && playing) { ctx.font = '44px system-ui'; ctx.textAlign = 'center'; ctx.fillText('☀️', 560, 60); }
          Chars.draw(ctx, who, P.x, 275, { walking: moving || P.walking, pose: P.pose === 'walk' ? '' : P.pose, t: P.t, scale: 1.15 });
          if (P.emoji && P.busy > 0) { ctx.font = '34px system-ui'; ctx.textAlign = 'center'; ctx.fillText(P.emoji, P.x + 50, 140 + Math.sin(P.t * 4) * 4); if (P.pose === 'sleep') ctx.fillText('💤', P.x - 40, 130); }
          if (conds.regnar && playing) { ctx.strokeStyle = '#3a78c9'; ctx.lineWidth = 2; for (var i = 0; i < 40; i++) { var rx = (i * 53 + P.t * 30) % W, ry = (i * 37 + P.t * 380) % 260; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 12); ctx.stroke(); } }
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
          var cv = K.canvas(W, H), sc = h('span', { class: 'big', text: 'fångst = 0' });
          el.appendChild(h('p', { text: 'Tryck på fiskarna för att fånga dem – men inte på stövlarna! Fånga 5 fiskar.' })); el.appendChild(cv); el.appendChild(h('div', { class: 'hud' }, sc));
          fishGame(cv, { onTick: function (n) { sc.textContent = 'fångst = ' + n + ' / 5'; }, onEnd: function () { gameDone = true; sc.textContent = 'fångst = 5 / 5 🎉'; el.appendChild(h('div', { class: 'okmsg', text: 'Grattis! Nu har Farfar middag. 🐟' })); finish(); } });
        } else {
          var stage = h('div', { class: 'big', style: 'text-align:center;padding:.6rem', text: '🥣' });
          var pz = K.puzzle({ title: 'Baka kanelbullar', goal: 'Lägg blocken i rätt ordning så att bullarna blir goda: blanda – jäsa – grädda – fika.',
            pool: [{ id: 'trash', label: '🗑 släng bullarna', cls: 'lk' }, { id: 'bake', label: '🔥 grädda i ugnen', cls: 'act' }, { id: 'mix', label: '🥣 blanda degen', cls: 'act' }, { id: 'eat', label: '☕ ät bullarna och fika', cls: 'act' }, { id: 'rise', label: '⏱ låt degen jäsa (vänta)', cls: 'ct' }, { id: 'freeze', label: '❄️ lägg degen i frysen', cls: 'lk' }],
            solution: ['mix', 'rise', 'bake', 'eat'], okText: 'Perfekta bullar! 🧁',
            onRun: function (fin) { var seq = ['🥣', '⏱', '🔥', '🧁', '☕🧁']; var i = 0; var iv = setInterval(function () { stage.textContent = seq[i++]; if (i >= seq.length) { clearInterval(iv); setTimeout(fin, 300); } }, 600); K.cleanups.push(function () { clearInterval(iv); }); },
            onSolved: function () { gameDone = true; finish(); } });
          el.appendChild(stage); el.appendChild(pz.el);
        }
        Farbror.set({ title: cfg.game, greeting: who === 'farfar' ? 'Fånga fiskarna – inte stövlarna!' : 'Ordningen är viktig när man bakar. Och i kod!', hints: who === 'farfar' ? ['En variabel som heter fångst räknar upp.', 'Stöveln är en fälla: den minskar poängen.'] : ['Man måste blanda degen innan den jäser.', 'Först jäsa, sedan grädda – inte tvärtom.'], code: function () { return codeFn(); }, keepCode: true });
        el.scrollIntoView && el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
      function finish() {
        if (!wishDone || !gameDone) return;
        K.award(who); starBox.textContent = '';
        var r = K.replik(cfg.name);
        starBox.appendChild(h('div', { class: 'card' }, h('h2', { text: '⭐ ' + cfg.name + '-stjärnan!' }), K.say(who, 'Vad roligt! Nu kan jag programmera också.'), r ? h('p', { class: 'chip', text: '💬 ' + cfg.name + ': ' + r }) : null,
          h('div', { class: 'row center' }, h('button', { class: 'btn green', text: 'Till kartan ▶', onclick: function () { K.go('hub'); } }))));
        starBox.scrollIntoView && starBox.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
      var go = h('button', { class: 'btn green', text: 'Visa vad ' + cfg.name + ' gör ▶', onclick: function () {
        var txt = ta.value.trim().slice(0, 400); K.state.wishes[who] = txt; K.save();
        script = Wish.parse(txt || cfg.ph, cfg.name); showScript(); } });
      var ex = h('button', { class: 'btn link', text: 'Använd ett exempel', onclick: function () { ta.value = cfg.ph; } });
      main.appendChild(h('div', { class: 'card' }, h('h2', { text: cfg.icon + ' ' + cfg.name }), K.say(who, 'Vad ska jag göra i spelet? Berätta med egna ord!'),
        h('label', { class: 'f', for: 'wish', text: 'Beskriv vad ' + cfg.name + ' ska göra:' }), ta,
        h('p', { class: 'muted', text: 'Texten sparas bara i den här webbläsaren (localStorage). Ingen AI – datorn letar efter nyckelord som “fiska”, “baka”, “tre gånger” och “om det regnar”.' }),
        h('div', { class: 'row' }, go, ex)));
      main.appendChild(stageBox); main.appendChild(gameBox); main.appendChild(starBox);
    };
  }
  K.grandCode = { fisk: FISK_CODE, baka: BAKA_CODE };
  K.screens.farfar = grand('farfar'); K.screens.farmor = grand('farmor');
})(window);
