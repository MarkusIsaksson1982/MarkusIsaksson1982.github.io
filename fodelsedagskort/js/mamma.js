/* Mamma: skogspromenad med tre utmaningar (stigen, halkan, mellanmålen). */
(function (root) {
  'use strict';
  var h = K.h, W = 640, H = 360;

  function hash(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function keyFlags(flags, map) {
    function dn(e) { var f = map[e.key]; if (f) { flags[f] = true; if (e.key.indexOf('Arrow') === 0 || e.key === ' ') e.preventDefault(); } }
    function up(e) { var f = map[e.key]; if (f && f !== 'j') flags[f] = false; }
    window.addEventListener('keydown', dn); window.addEventListener('keyup', up);
    K.cleanups.push(function () { window.removeEventListener('keydown', dn); window.removeEventListener('keyup', up); });
  }
  function holdBtn(btn, flags, name) {
    var on = function (e) { e.preventDefault(); flags[name] = true; }, off = function () { flags[name] = false; };
    btn.addEventListener('pointerdown', on); btn.addEventListener('pointerup', off); btn.addEventListener('pointerleave', off); btn.addEventListener('pointercancel', off);
  }

  /* ===== Utmaning 1: stigen ===== */
  function center(wy) { return 320 + 100 * Math.sin(wy * 0.010) + 25 * Math.sin(wy * 0.023); }
  function pathGame(canvas, o) {
    var ctx = canvas.getContext('2d');
    var s = { t: 0, scroll: 0, x: 320, on: 0, tot: 0, off: false, done: false, px: 380, fx: 260 };
    K.dbg = K.dbg || {}; K.dbg.path = s; K.pathCenter = center;
    var flags = { l: false, r: false }, HALF = 62, DUR = o.duration || 22;
    if (!o.auto) { keyFlags(flags, { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r' }); }
    if (o.btnL) { holdBtn(o.btnL, flags, 'l'); holdBtn(o.btnR, flags, 'r'); }
    function down(e) { if (o.auto) return; var p = K.canvasXY(canvas, e); if (p.x < W / 2) flags.l = true; else flags.r = true; }
    function up() { flags.l = flags.r = false; }
    if (!o.auto) { canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointerleave', up); }
    function draw() {
      for (var y = 0; y < H; y += 40) { var band = Math.floor((s.scroll + (H - y)) / 40) % 2; ctx.fillStyle = band ? '#58b447' : '#4fa83f'; ctx.fillRect(0, y, W, 40); }
      for (y = 0; y < H; y += 3) {
        var wy = s.scroll + (H - y), cx = center(wy);
        ctx.fillStyle = '#6b4a2a'; ctx.fillRect(cx - HALF - 5, y, HALF * 2 + 10, 3);
        ctx.fillStyle = '#d2ac72'; ctx.fillRect(cx - HALF, y, HALF * 2, 3);
      }
      // träd längs stigen
      var first = Math.floor(s.scroll / 70) - 1;
      for (var i = first + Math.ceil(H / 70) + 2; i >= first; i--) {
        var wy2 = i * 70, sy = H - (wy2 - s.scroll); if (sy < -60 || sy > H + 60) continue;
        [-1, 1].forEach(function (sd, k) {
          var c = center(wy2), tx = c + sd * (HALF + 40 + hash(i * 2 + k) * 110);
          if (tx > 10 && tx < W - 10) K.bg.tree(ctx, tx, sy, 0.8 + hash(i + k) * 0.4, k);
        });
      }
      var cxm = center(s.scroll + 90);
      var tt = s.t;
      Chars.draw(ctx, 'farbror', s.fx, 322, { view: 'back', walking: true, t: tt + 1, scale: 0.85 });
      Chars.draw(ctx, 'pappa', s.px, 312, { view: 'back', walking: true, t: tt + .5, scale: 0.85 });
      if (s.off && Math.floor(tt * 6) % 2 === 0) { ctx.globalAlpha = .55; }
      Chars.draw(ctx, 'mamma', s.x, 285, { view: 'back', walking: true, t: tt, scale: 0.95 });
      ctx.globalAlpha = 1;
      if (s.off) { ctx.fillStyle = '#ff5a4f'; ctx.font = 'bold 22px system-ui'; ctx.textAlign = 'center'; ctx.fillText('Utanför stigen!', W / 2, 40); }
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(0, H - 8, W * (s.t / DUR), 8);
    }
    var loop = K.loop(function (dt) {
      if (!s.done) {
        s.t += dt; s.scroll += 85 * dt;
        var c = center(s.scroll + 90), dir = 0;
        if (o.auto) { if (Math.abs(s.x - c) > 22) dir = s.x < c ? 1 : -1; }
        else dir = (flags.r ? 1 : 0) - (flags.l ? 1 : 0);
        s.x = K.clamp(s.x + dir * 190 * dt, 40, W - 40);
        s.off = Math.abs(s.x - c) > HALF - 8;
        s.tot += dt; if (!s.off) s.on += dt;
        var cp = center(s.scroll + 60);
        s.px += (cp + 55 - s.px) * Math.min(1, dt * 2.5); s.fx += (cp - 55 - s.fx) * Math.min(1, dt * 2.5);
        if (o.onTick) o.onTick({ pct: Math.round(100 * s.on / Math.max(.001, s.tot)), t: s.t, dur: DUR, off: s.off });
        if (s.t >= DUR) { s.done = true; o.onEnd({ pct: Math.round(100 * s.on / s.tot) }); }
      }
      draw();
    });
    draw();
    return { stop: loop.stop };
  }

  /* ===== Utmaning 2: halkan (även bonus-obbyn) ===== */
  var OBS = {
    rot:   { w: 40, h: 22, c: '#7a4a24', name: 'Rot', say: 'Rot! Hoppa!' },
    is:    { w: 62, h: 4,  c: '#bfe9ff', name: 'Is', say: 'Halt! Is!' },
    lera:  { w: 56, h: 6,  c: '#6b4a2a', name: 'Lera', say: 'Lera – hoppa över!' },
    sten:  { w: 36, h: 32, c: '#8b8f99', name: 'Sten', say: 'Sten!' },
    lucka: { w: 60, h: 2,  c: '#1a1a2e', name: 'Lucka', say: 'Ett hål i banan!' },
    stjarna: { w: 26, h: 0, c: '#ffd24a', name: 'Stjärna', say: 'Ta stjärnan!' }
  };
  var DEFAULT_TYPES = ['rot', 'is', 'lera', 'rot', 'sten', 'is', 'rot', 'lera', 'sten', 'is', 'rot', 'lera'];

  function buildCourse(kind, seed) {
    var ext = K.ext(), r = K.rng(seed || 7), list = [];
    if (kind === 'bonus' && ext.bonusbana) {
      ext.bonusbana.hinder.forEach(function (b) { list.push({ typ: b.typ, gap: b.avstand }); });
      return list;
    }
    var n = kind === 'bonus' ? K.clamp(K.state.age || 11, 6, 24) : 12;
    var pool = (kind === 'bonus') ? ['rot', 'is', 'lera', 'sten', 'lucka', 'stjarna'] : DEFAULT_TYPES.slice();
    for (var i = 0; i < n; i++) {
      var typ = kind === 'bonus' ? pool[Math.floor(r() * pool.length)] : DEFAULT_TYPES[i % DEFAULT_TYPES.length];
      list.push({ typ: typ, gap: 1 + Math.floor(r() * 3) });
    }
    if (kind !== 'bonus') ext.hinder.forEach(function (hd, k) { // egna hinder ersätter några vanliga
      var at = 2 + k * 3; if (at < list.length) list[at] = { typ: hd.typ, gap: 2, emoji: hd.emoji, label: hd.namn };
    });
    return list;
  }

  function runGame(canvas, o) {
    var ctx = canvas.getContext('2d'), G = 300, SPEED = (o.easy ? 150 : 185) * 1;
    var course = o.course, obs = [], x = 620;
    course.forEach(function (c) {
      var d = OBS[c.typ]; x += 150 + c.gap * 55 + d.w;
      obs.push({ x: x, typ: c.typ, w: d.w, h: d.h, emoji: c.emoji, label: c.label, hit: false, got: false });
    });
    var endX = x + 140;
    var hero = { x: 150, y: G, vy: 0, inv: 0, slip: 0, auto: !!o.auto, who: o.hero || 'mamma' };
    var mates = [{ x: 90, y: G, vy: 0, who: 'pappa' }, { x: 48, y: G, vy: 0, who: 'farbror' }];
    var s = { dist: 0, bal: 3, stars: 0, done: false, msg: '', t: 0, over: false };
    K.dbg = K.dbg || {}; K.dbg.run = { s: s, obs: obs, hero: hero };
    var flags = { j: false };
    if (!o.auto) {
      keyFlags(flags, { ' ': 'j', ArrowUp: 'j', w: 'j', W: 'j' });
      canvas.addEventListener('pointerdown', function () { flags.j = true; });
      if (o.btnJ) o.btnJ.addEventListener('pointerdown', function (e) { e.preventDefault(); flags.j = true; });
    }
    function jump(r) { if (r.y >= G - 0.5) { r.vy = -560; } }
    function near(r) { return obs.some(function (b) { var d = b.x - s.dist - (r.x - 0); return b.typ !== 'stjarna' && !b.got && d > -10 && d < 40 && b.x + b.w - s.dist > r.x - 8; }); }
    function update(dt) {
      s.t += dt; s.dist += SPEED * dt;
      if (hero.auto) { if (near(hero)) jump(hero); } else if (flags.j) { flags.jt = (flags.jt || 0) + dt; if (hero.y >= G - 0.5) { jump(hero); flags.j = false; flags.jt = 0; } else if (flags.jt > 0.15) { flags.j = false; flags.jt = 0; } }
      mates.forEach(function (m) { if (near(m)) jump(m); });
      [hero].concat(mates).forEach(function (r) { r.vy += 1400 * dt; r.y += r.vy * dt; if (r.y > G) { r.y = G; r.vy = 0; } });
      hero.inv = Math.max(0, hero.inv - dt); hero.slip = Math.max(0, hero.slip - dt);
      var upcoming = null;
      obs.forEach(function (b) {
        var sx = b.x - s.dist;
        if (!upcoming && sx > hero.x - 20 && b.typ !== 'stjarna') upcoming = b;
        var ov = sx < hero.x + 10 && sx + b.w > hero.x - 10;
        if (b.typ === 'stjarna') {
          if (!b.got && ov && hero.y < G - 25) { b.got = true; s.stars++; }
        } else if (ov && hero.y > G - b.h - 2 && hero.inv <= 0 && !b.hit) {
          b.hit = true; hero.inv = 1.2; hero.slip = 0.8; s.bal--;
          s.msg = 'Aj! ' + (b.typ === 'is' || b.typ === 'lera' ? 'Halkade till!' : 'Snubblade!');
        }
      });
      if (upcoming && upcoming.x - s.dist < 330 && !s.over) s.msg = (upcoming.label ? upcoming.label + '! Hoppa!' : OBS[upcoming.typ].say);
      if (o.onTick) o.onTick({ bal: s.bal, stars: s.stars, msg: s.msg, prog: Math.min(1, s.dist / (endX - 300)) });
      if (s.bal <= 0 && !s.over) { s.over = true; s.done = true; o.onEnd({ ok: false, bal: 0, stars: s.stars }); }
      else if (s.dist > endX - 300 && !s.over) { s.over = true; s.done = true; o.onEnd({ ok: true, bal: s.bal, stars: s.stars }); }
    }
    function drawBG() {
      var g = ctx.createLinearGradient(0, 0, 0, G); g.addColorStop(0, '#6ec3ff'); g.addColorStop(1, '#e2f5ff');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, G);
      K.bg.cloud(ctx, ((300 - s.dist * 0.1) % 760 + 760) % 760 - 100, 50, 1); K.bg.cloud(ctx, ((620 - s.dist * 0.07) % 760 + 760) % 760 - 100, 90, 0.8);
      for (var i = -1; i < 9; i++) { var tx = i * 90 - (s.dist * 0.35) % 90 + 20; K.bg.tree(ctx, tx, G - 12, 0.9, 1); }
      for (i = -1; i < 6; i++) { var tx2 = i * 140 - (s.dist * 0.6) % 140; K.bg.tree(ctx, tx2, G + 2, 1.15, 0); }
      ctx.fillStyle = '#4fa83f'; ctx.fillRect(0, G, W, H - G);
      ctx.fillStyle = '#3d8a31'; ctx.fillRect(0, G, W, 6);
      for (i = 0; i < 12; i++) { ctx.fillStyle = i % 2 ? '#47993a' : '#4fa83f'; ctx.fillRect(((i * 60 - s.dist) % 720 + 720) % 720 - 60, G + 6, 60, H - G); }
    }
    function drawObs() {
      obs.forEach(function (b) {
        var sx = b.x - s.dist; if (sx < -120 || sx > W + 50) return; var d = OBS[b.typ];
        if (b.typ === 'stjarna') { if (!b.got) { ctx.font = '28px system-ui'; ctx.textAlign = 'center'; ctx.fillText('⭐', sx + 13, G - 70 + Math.sin(s.t * 4) * 4); } return; }
        if (b.typ === 'lucka') { ctx.fillStyle = '#1a1a2e'; ctx.fillRect(sx, G, b.w, 40); ctx.strokeStyle = '#000'; ctx.strokeRect(sx, G, b.w, 40); return; }
        var hh = Math.max(b.h, 6);
        ctx.fillStyle = d.c; ctx.fillRect(sx, G - hh + 4, b.w, hh); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 2; ctx.strokeRect(sx + 1, G - hh + 5, b.w - 2, hh - 2);
        if (b.typ === 'is') { ctx.fillStyle = '#fff'; ctx.fillRect(sx + 10, G - 2, 14, 2); ctx.fillRect(sx + 40, G - 2, 10, 2); }
        if (b.emoji) { ctx.font = '24px system-ui'; ctx.textAlign = 'center'; ctx.fillText(b.emoji, sx + b.w / 2, G - hh - 6); }
      });
    }
    function draw() {
      drawBG(); drawObs();
      mates.forEach(function (m, i) { Chars.draw(ctx, m.who, m.x, m.y, { walking: m.y >= G, t: s.t + i, scale: 0.8 }); });
      var blink = hero.inv > 0 && Math.floor(s.t * 14) % 2 === 0;
      if (!blink) Chars.draw(ctx, hero.who, hero.x, hero.y, { walking: hero.y >= G && hero.slip <= 0, pose: hero.slip > 0 ? 'slip' : (hero.y < G ? 'jump' : ''), t: s.t, age: K.state.age, scale: 0.95 });
    }
    var loop = K.loop(function (dt) { if (!s.done) update(dt); draw(); });
    draw();
    return { stop: loop.stop };
  }

  /* ===== Utmaning 3: mellanmålen ===== */
  var SNACKS = [
    { id: 'banan', namn: 'Banan', emoji: '🍌', energi: 25 }, { id: 'choklad', namn: 'Chokladbit', emoji: '🍫', energi: 20 },
    { id: 'macka', namn: 'Smörgås', emoji: '🥪', energi: 35 }, { id: 'saft', namn: 'Saft', emoji: '🧃', energi: 15 },
    { id: 'apple', namn: 'Äpple', emoji: '🍎', energi: 20 }
  ];
  function snackGame(canvas, o) {
    var ctx = canvas.getContext('2d'), DUR = 45, pool = SNACKS.concat(K.ext().mellanmal), r = K.rng(21);
    var s = { t: 0, energy: 100, min: 0, snacks: [], next: 4, eaten: 0, floats: [], done: false, msg: 'Tryck på mellanmålen när Mamma håller fram dem!' };
    K.dbg = K.dbg || {}; K.dbg.snack = s;
    var DRAIN = 1.15;
    canvas.addEventListener('pointerdown', function (e) {
      if (s.done) return; var p = K.canvasXY(canvas, e);
      for (var i = s.snacks.length - 1; i >= 0; i--) {
        var sn = s.snacks[i];
        if (Math.abs(p.x - sn.x) < 40 && Math.abs(p.y - sn.y) < 40) {
          var before = s.energy; s.energy = Math.min(100, s.energy + sn.def.energi); s.eaten++;
          var gain = Math.round(s.energy - before);
          s.floats.push({ x: sn.x, y: sn.y, t: 0, text: gain > 0 ? '+' + gain : 'Du var inte så hungrig!' });
          s.msg = sn.def.text || ('Mums, ' + sn.def.namn.toLowerCase() + '!');
          s.snacks.splice(i, 1); break;
        }
      }
    });
    function draw() {
      var g = ctx.createLinearGradient(0, 0, 0, 280); g.addColorStop(0, '#8fd3ff'); g.addColorStop(1, '#e6f6ff');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, 300);
      var sp = s.energy < 30 ? 30 : 70;
      for (var i = -1; i < 9; i++) K.bg.tree(ctx, i * 90 - (s.t * sp * 0.5) % 90 + 20, 288, 0.9, 1);
      ctx.fillStyle = '#4fa83f'; ctx.fillRect(0, 290, W, 70);
      ctx.fillStyle = '#d2ac72'; ctx.fillRect(0, 300, W, 40);
      for (i = 0; i < 12; i++) { ctx.fillStyle = '#c29a60'; ctx.fillRect(((i * 70 - s.t * sp) % 840 + 840) % 840 - 70, 318, 30, 4); }
      var tired = s.energy < 30, wt = s.t * (tired ? 0.45 : 1);
      Chars.draw(ctx, 'farbror', 250, 335, { walking: true, t: wt + 1, scale: 0.95 });
      Chars.draw(ctx, 'pappa', 150, 335, { walking: true, t: wt + .5, scale: 0.95 });
      Chars.draw(ctx, 'mamma', 360, 335, { walking: true, t: wt, scale: 1.0 });
      if (tired) { ctx.font = '22px system-ui'; ctx.textAlign = 'center'; ctx.fillText('💤', 380, 200); ctx.fillText('😮‍💨', 160, 200); }
      s.snacks.forEach(function (sn) {
        var y = sn.y + Math.sin(s.t * 3 + sn.x) * 5;
        ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.strokeStyle = '#1b1f3a'; ctx.lineWidth = 3; ctx.fillRect(sn.x - 30, y - 30, 60, 60); ctx.strokeRect(sn.x - 30, y - 30, 60, 60);
        ctx.font = '34px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#000'; ctx.fillText(sn.def.emoji, sn.x, y + 12);
        ctx.font = 'bold 11px system-ui'; ctx.fillText('+' + sn.def.energi, sn.x, y + 27);
        ctx.fillStyle = '#ff5a4f'; ctx.fillRect(sn.x - 30, y + 30, 60 * Math.max(0, sn.life / 5), 4);
      });
      s.floats.forEach(function (f) { ctx.font = 'bold 20px system-ui'; ctx.fillStyle = '#157f2e'; ctx.textAlign = 'center'; ctx.fillText(f.text, f.x, f.y - 30 - f.t * 40); });
    }
    var loop = K.loop(function (dt) {
      if (!s.done) {
        s.t += dt; s.min = Math.min(120, s.t / DUR * 120);
        s.energy -= DRAIN * (120 / DUR) * dt; if (s.energy < 0) s.energy = 0;
        s.next -= dt;
        if (s.next <= 0 && s.snacks.length < 2 && s.min < 112) {
          s.next = 4.5 + r() * 2.5;
          s.snacks.push({ x: 200 + Math.floor(r() * 5) * 90, y: 90 + Math.floor(r() * 3) * 55, def: pool[Math.floor(r() * pool.length)], life: 5 });
        }
        s.snacks.forEach(function (sn) { sn.life -= dt; }); s.snacks = s.snacks.filter(function (sn) { return sn.life > 0; });
        s.floats.forEach(function (f) { f.t += dt; }); s.floats = s.floats.filter(function (f) { return f.t < 1.2; });
        if (o.onTick) o.onTick({ energy: Math.round(s.energy), min: Math.round(s.min), msg: s.msg });
        if (s.energy <= 0) { s.done = true; o.onEnd({ ok: false, min: Math.round(s.min) }); }
        else if (s.t >= DUR) { s.done = true; o.onEnd({ ok: true, energy: Math.round(s.energy), eaten: s.eaten }); }
      }
      draw();
    });
    draw();
    return { stop: loop.stop };
  }

  /* ===== Kodexempel ===== */
  var CODE1 = [
    { titel: 'Styr med knapparna', note: 'En HÄNDELSE: något händer (en tangent trycks) och då körs koden.',
      block: 'när [pil höger] trycks\n  ändra x med 10\nnär [pil vänster] trycks\n  ändra x med -10',
      lua: 'local x = 320            -- Mammas plats i sidled\n\nfunction love.keypressed(key)   -- händelse: en tangent trycks\n  if key == "right" then\n    x = x + 10\n  elseif key == "left" then\n    x = x - 10\n  end\nend',
      luau: 'local UserInputService = game:GetService("UserInputService")\nlocal mamma = workspace.Mamma   -- en Part\n\nUserInputService.InputBegan:Connect(function(input, upptagen)\n\tif upptagen then return end\n\tif input.KeyCode == Enum.KeyCode.Right then\n\t\tmamma.Position += Vector3.new(2, 0, 0)\n\telseif input.KeyCode == Enum.KeyCode.Left then\n\t\tmamma.Position -= Vector3.new(2, 0, 0)\n\tend\nend)' },
    { titel: 'Autopilot', note: 'En SLINGA (för alltid) med ett VILLKOR (om) inuti.',
      block: 'när grön flagga klickas\nför alltid\n  om <(avstånd till stigens mitt) > 25> då\n    styr mot stigen',
      lua: 'local x, mitt = 320, 320    -- mitt = var stigen går just nu\n\nfunction love.update(dt)    -- körs om och om igen (ca 60 gånger/s)\n  if math.abs(x - mitt) > 25 then      -- om Mamma är för långt från mitten\n    if x < mitt then x = x + 150 * dt else x = x - 150 * dt end\n  end\nend',
      luau: 'local RunService = game:GetService("RunService")\nlocal mamma = workspace.Mamma\nlocal mitt = 0   -- stigens mitt (X)\n\nRunService.Heartbeat:Connect(function(dt)   -- varje bildruta\n\tif math.abs(mamma.Position.X - mitt) > 5 then\n\t\tlocal riktning = if mamma.Position.X < mitt then 1 else -1\n\t\tmamma.Position += Vector3.new(riktning * 20 * dt, 0, 0)\n\tend\nend)' }
  ];
  var CODE2 = [
    { titel: 'Rör vid hinder', note: 'Touched är Robloxs händelse "något rör vid den här delen".',
      block: 'när Mamma rör vid [rot]\n  ändra balans med -1\n  säg [Aj!] i 1 sekund',
      lua: 'local balans = 3\n\nlocal function ror(a, b)   -- true om a och b överlappar\n  return a.x < b.x + b.w and a.x + a.w > b.x\n     and a.y + a.h > b.y\nend\n\nfunction love.update(dt)\n  if ror(mamma, rot) then   -- samma idé som Touched\n    balans = balans - 1\n  end\nend',
      luau: 'local balans = 3\nlocal rot = workspace.Rot\n\nrot.Touched:Connect(function(del)\n\tif del.Parent:FindFirstChild("Humanoid") then\n\t\tbalans -= 1\n\t\tprint("Aj! Balans kvar: " .. balans)\n\tend\nend)' },
    { titel: 'Autohoppa', note: 'Slinga + villkor + vänta = ett litet program som hoppar själv.',
      block: 'för alltid\n  om <hinder framför Mamma> då\n    hoppa\n    vänta 0.5 sekunder',
      lua: 'local vila = 0\n\nfunction love.update(dt)\n  vila = vila - dt\n  if hinderFramfor(mamma) and vila <= 0 then  -- din egen funktion\n    mamma.vy = -520    -- hoppa!\n    vila = 0.5         -- vänta 0,5 s innan nästa hopp\n  end\nend',
      luau: 'local humanoid = workspace.Mamma.Humanoid\n\nwhile true do\n\tif hinderFramfor() then   -- din egen funktion som kollar framför Mamma\n\t\thumanoid.Jump = true\n\t\ttask.wait(0.5)\n\tend\n\ttask.wait(0.05)\nend' }
  ];
  var CODE3 = [
    { titel: 'Energi (variabel)', note: 'En VARIABEL är en ruta som minns ett tal. Här: energi.',
      block: 'sätt [energi] till 100\nupprepa 120 gånger\n  ändra [energi] med -1\n  om <(energi) < 30> då\n    ät mellanmål (ändra energi med 40)',
      lua: 'local energi = 100\n\nfor minut = 1, 120 do\n  energi = energi - 1\n  if energi < 30 then\n    print("Mamma delar ut ett mellanmål!")\n    energi = energi + 40\n  end\nend\nprint("Framme med energi kvar: " .. energi)',
      luau: 'local energi = 100\n\nfor minut = 1, 120 do\n\tenergi -= 1\n\tif energi < 30 then\n\t\tprint("Mamma delar ut ett mellanmål!")\n\t\tenergi += 40\n\tend\n\ttask.wait(0.05)   -- en minut går på 0,05 sekunder\nend\nprint("Framme med energi kvar: " .. energi)' },
    { titel: 'Klicka på snacket', note: 'Här är det en HÄNDELSE som ändrar variabeln: klicket.',
      block: 'när det här spriten klickas\n  ändra [energi] med 25',
      lua: 'local energi = 60\n\nfunction love.mousepressed(mx, my, knapp)   -- händelse: musklick\n  if knapp == 1 then\n    energi = math.min(100, energi + 25)     -- aldrig mer än 100\n  end\nend',
      luau: 'local energi = 60\nlocal snack = workspace.Banan   -- en Part med ett ClickDetector i\n\nsnack.ClickDetector.MouseClick:Connect(function(spelare)\n\tenergi = math.min(100, energi + 25)\n\tsnack:Destroy()\nend)' }
  ];

  K.mammaCode = { c1: CODE1, c2: CODE2, c3: CODE3 };

  /* ===== Skärmen ===== */
  K.screens.mamma = function (main) {
    var box = h('div');
    var fails = { c1: 0, c2: 0, c3: 0 };
    var labels = ['Stigen', 'Halkan', 'Mellanmålen'];
    function hdr(cur, doneArr) {
      var mins = [0, 40, 80, 120][Math.min(3, cur + (doneArr && doneArr[cur] ? 1 : 0))] || 0;
      return h('div', {}, h('h2', { text: '🌲 Skogspromenaden med Mamma' }), K.steps(labels.map(function (l, i) { return (i + 1) + '. ' + l; }), cur, doneArr),
        h('div', { class: 'muted', text: 'Promenaden: ' + Math.floor(mins / 60) + ':' + (mins % 60 < 10 ? '0' : '') + (mins % 60) + ' av 2:00 timmar' }));
    }
    var done = [false, false, false];
    function intro() {
      box.textContent = '';
      Farbror.set({ title: 'Följer med på promenaden', greeting: 'Hej! Jag går med i skogen. Fråga mig om du behöver tips – eller tryck på Hur funkar koden?',
        hints: ['Tre utmaningar väntar. Efter varje får du bygga ett litet program av block.', 'Blocken fungerar som i Scratch – och jag visar samma sak i Lua och Luau.'], code: CODE1 });
      box.appendChild(h('div', { class: 'card' }, hdr(-1, done),
        K.say('mamma', K.kidName() ? 'Hej ' + K.kidName() + '! Nu går vi på en skogspromenad på 2 timmar. Pappa och Farbror följer med!' : 'Nu går vi på en skogspromenad på 2 timmar! Pappa och Farbror följer med.'),
        h('p', { text: 'Tre utmaningar: hålla sig på stigen, undvika att halka och äta tillräckligt med Mammas mellanmål för att orka hela vägen.' }),
        h('div', { class: 'row center' }, ['mamma', 'pappa', 'farbror', 'barn'].map(function (w) { return K.portrait(w, 60, 84); })),
        h('div', { class: 'row center', style: 'margin-top:.8rem' }, h('button', { class: 'btn green', text: 'Starta promenaden ▶', onclick: c1 }))));
    }

    /* --- 1 --- */
    function c1() {
      K.clearCleanups(); box.textContent = '';
      Farbror.set({ title: 'Utmaning 1: Stigen', greeting: 'Håll Mamma på stigen!', hints: ['Tryck och håll ◀ eller ▶ (eller piltangenterna / A och D).', 'Stigen svänger. Titta lite framåt och styr i tid!', 'Du behöver vara på stigen minst 70 % av tiden.'], code: CODE1 });
      var cv = K.canvas(W, H), bar = h('div', { class: 'bar' }, h('i')), pct = h('span', { text: 'På stigen: –' });
      var L = h('button', { class: 'btn', text: '◀ Vänster' }), R = h('button', { class: 'btn', text: 'Höger ▶' });
      var res = h('div'), startBtn = h('button', { class: 'btn green', text: fails.c1 ? 'Försök igen ▶' : 'Starta ▶' });
      box.appendChild(h('div', { class: 'card' }, hdr(0, done), h('p', { text: 'Håll Mamma på stigen medan ni går. Det här är en händelse: när du trycker på en knapp ändras Mammas plats.' }), cv, h('div', { class: 'hud' }, pct, bar), h('div', { class: 'pad' }, L, R), res, h('div', { class: 'row center' }, startBtn)));
      var gm = null; pathGame(cv, { duration: 1e9, onTick: function () { }, onEnd: function () { } }).stop(); // visa första bilden
      startBtn.addEventListener('click', function () {
        startBtn.remove(); res.textContent = ''; K.clearCleanups();
        pathGame(cv, { btnL: L, btnR: R, duration: 22,
          onTick: function (t) { pct.textContent = 'På stigen: ' + t.pct + ' %'; bar.firstChild.style.width = t.pct + '%'; bar.classList.toggle('low', t.pct < 70); },
          onEnd: function (r) {
            if (r.pct >= 70) { res.appendChild(h('div', { class: 'okmsg', text: 'Bra gått! ' + r.pct + ' % på stigen. 🎉' })); res.appendChild(h('div', { class: 'row center' }, h('button', { class: 'btn green', text: 'Bygg en autopilot ▶', onclick: p1 }))); }
            else { fails.c1++; res.appendChild(h('div', { class: 'err', text: 'Bara ' + r.pct + ' % på stigen – det behövs 70 %. Försök igen!' })); res.appendChild(h('div', { class: 'row center' }, h('button', { class: 'btn orange', text: 'Försök igen ▶', onclick: c1 }), fails.c1 >= 2 ? h('button', { class: 'btn link', text: 'Hoppa över', onclick: p1 }) : null)); }
          } });
      });
    }
    function p1() {
      K.clearCleanups(); box.textContent = '';
      Farbror.set({ title: 'Bygg autopiloten', greeting: 'Autopiloten ska köra hela tiden och styra när Mamma kommit utanför.', hints: ['Börja med slingan som körs hela tiden.', 'Inuti slingan behövs ett villkor: OM något är sant…', '…då ska något hända: styr tillbaka mot stigen.'], code: CODE1, keepCode: false });
      var cv = K.canvas(W, H); cv.style.display = 'none';
      var pz = K.puzzle({ title: 'Autopilot för Mamma', goal: 'Bygg programmet: Hela tiden – om Mamma är utanför stigen – styr tillbaka.',
        pool: [{ id: 'wait', label: '⏱ vänta 10 sekunder', cls: 'ct' }, { id: 'steer', label: '↔ styr mot stigen', cls: 'mo', ind: 2 }, { id: 'forever', label: '🔁 för alltid', cls: 'ct' }, { id: 'say', label: '💬 säg “Hej!”', cls: 'lk' }, { id: 'ifoff', label: '❓ om Mamma är utanför stigen', cls: 'ct', ind: 1 }],
        solution: ['forever', 'ifoff', 'steer'], okText: 'Autopiloten funkar! Mamma stannar på stigen av sig själv. 🎉',
        onRun: function (fin) { cv.style.display = 'block'; K.clearCleanups(); pathGame(cv, { auto: true, duration: 8, onTick: function () { }, onEnd: function () { setTimeout(fin, 400); } }); },
        onSolved: function () { nextBtn.style.display = ''; } });
      var nextBtn = h('button', { class: 'btn green', text: 'Nästa utmaning: Halkan ▶', style: 'display:none', onclick: function () { done[0] = true; c2(); } });
      box.appendChild(h('div', { class: 'card' }, hdr(0, done), pz.el, cv, h('div', { class: 'row center', style: 'margin-top:.6rem' }, nextBtn)));
    }

    /* --- 2 --- */
    function c2() {
      K.clearCleanups(); box.textContent = '';
      Farbror.set({ title: 'Utmaning 2: Halkan', greeting: 'Rötter, is och lera! Hoppa i rätt ögonblick.', hints: ['Tryck mellanslag, ▲ eller på skärmen – eller på knappen – för att hoppa.', 'Hoppa lite innan hindret. Du har tre balanspoäng.', 'Efter flera försök blir det lite lättare.'], code: CODE2 });
      var cv = K.canvas(W, H), bar = h('div', { class: 'bar' }, h('i')), hearts = h('span', { text: 'Balans: ❤️❤️❤️' }), msg = h('div', { class: 'muted', style: 'min-height:1.4em', role: 'status' });
      var J = h('button', { class: 'btn', text: '🦘 Hoppa' }), res = h('div'), startBtn = h('button', { class: 'btn green', text: fails.c2 ? 'Försök igen ▶' : 'Starta ▶' });
      box.appendChild(h('div', { class: 'card' }, hdr(1, done), h('p', { text: 'Skogsstigen är full av hinder. Hoppa över dem så att Mamma inte halkar!' }), cv, h('div', { class: 'hud' }, hearts, bar), msg, h('div', { class: 'pad' }, J), res, h('div', { class: 'row center' }, startBtn)));
      var preview = runGame(cv, { course: buildCourse('halkan'), auto: true, easy: true, onTick: function () { }, onEnd: function () { } }); setTimeout(preview.stop, 50);
      startBtn.addEventListener('click', function () {
        startBtn.remove(); res.textContent = ''; K.clearCleanups();
        runGame(cv, { course: buildCourse('halkan'), btnJ: J, easy: fails.c2 >= 2, onTick: function (t) { hearts.textContent = 'Balans: ' + '❤️'.repeat(Math.max(0, t.bal)) + '🖤'.repeat(Math.max(0, 3 - t.bal)); bar.firstChild.style.width = Math.round(t.prog * 100) + '%'; msg.textContent = t.msg; },
          onEnd: function (r) {
            if (r.ok) { res.appendChild(h('div', { class: 'okmsg', text: 'Fint! Mamma gick hela vägen utan att ramla. 🎉' })); res.appendChild(h('div', { class: 'row center' }, h('button', { class: 'btn green', text: 'Bygg en autohoppare ▶', onclick: p2 }))); }
            else { fails.c2++; res.appendChild(h('div', { class: 'err', text: 'Mamma halkade för många gånger. Prova igen – ' + (fails.c2 >= 2 ? 'nu går det lite långsammare.' : 'hoppa lite tidigare!') })); res.appendChild(h('div', { class: 'row center' }, h('button', { class: 'btn orange', text: 'Försök igen ▶', onclick: c2 }), fails.c2 >= 2 ? h('button', { class: 'btn link', text: 'Hoppa över', onclick: p2 }) : null)); }
          } });
      });
    }
    function p2() {
      K.clearCleanups(); box.textContent = '';
      Farbror.set({ title: 'Bygg autohopparen', greeting: 'Nu ska Mamma hoppa själv!', hints: ['Slinga först – det ska gälla hela tiden.', 'Villkoret: OM det finns ett hinder framför…', '…då hoppa och vänta en kort stund.'], code: CODE2 });
      var cv = K.canvas(W, H); cv.style.display = 'none';
      var pz = K.puzzle({ title: 'Autohoppare för Mamma', goal: 'Bygg: hela tiden – om ett hinder är framför – hoppa – vänta en halv sekund.',
        pool: [{ id: 'hit', label: '💥 ändra balans med −1', cls: 'vr', ind: 2 }, { id: 'wait', label: '⏱ vänta 0,5 sekunder', cls: 'ct', ind: 2 }, { id: 'forever', label: '🔁 för alltid', cls: 'ct' }, { id: 'jump', label: '🦘 hoppa', cls: 'mo', ind: 2 }, { id: 'ifobs', label: '❓ om ett hinder är framför Mamma', cls: 'ct', ind: 1 }],
        solution: ['forever', 'ifobs', 'jump', 'wait'], okText: 'Mamma hoppar själv! 🎉',
        onRun: function (fin) { cv.style.display = 'block'; K.clearCleanups(); runGame(cv, { course: buildCourse('halkan'), auto: true, onTick: function () { }, onEnd: function () { setTimeout(fin, 300); } }); },
        onSolved: function () { nextBtn.style.display = ''; } });
      var nextBtn = h('button', { class: 'btn green', text: 'Sista utmaningen: Mellanmålen ▶', style: 'display:none', onclick: function () { done[1] = true; c3(); } });
      box.appendChild(h('div', { class: 'card' }, hdr(1, done), pz.el, cv, h('div', { class: 'row center', style: 'margin-top:.6rem' }, nextBtn)));
    }

    /* --- 3 --- */
    function c3() {
      K.clearCleanups(); box.textContent = '';
      Farbror.set({ title: 'Utmaning 3: Mellanmålen', greeting: 'Energin sjunker hela tiden. Mamma delar ut mellanmål!', hints: ['Tryck på mellanmålen som dyker upp – innan de försvinner.', 'Ät när energin är under hälften, då går inget till spillo.', 'Du måste ha energi kvar när klockan når 2:00.'], code: CODE3 });
      var cv = K.canvas(W, H), bar = h('div', { class: 'bar' }, h('i')), en = h('span', { text: 'Energi: 100' }), clock = h('span', { text: 'Tid: 0:00' }), msg = h('div', { class: 'muted', style: 'min-height:1.4em', role: 'status' });
      var res = h('div'), startBtn = h('button', { class: 'btn green', text: fails.c3 ? 'Försök igen ▶' : 'Starta ▶' });
      box.appendChild(h('div', { class: 'card' }, hdr(2, done), h('p', { text: 'Under en 2 timmar lång promenad sjunker energin. Äta rätt mellanmål i rätt tid – då orkar alla hela vägen!' }), cv, h('div', { class: 'hud' }, en, bar, clock), msg, res, h('div', { class: 'row center' }, startBtn)));
      var pv = snackGame(cv, { onTick: function () { }, onEnd: function () { } }); setTimeout(pv.stop, 50);
      startBtn.addEventListener('click', function () {
        startBtn.remove(); res.textContent = ''; K.clearCleanups();
        snackGame(cv, { onTick: function (t) { en.textContent = 'Energi: ' + t.energy; bar.firstChild.style.width = t.energy + '%'; bar.classList.toggle('low', t.energy < 30); clock.textContent = 'Tid: ' + Math.floor(t.min / 60) + ':' + (t.min % 60 < 10 ? '0' : '') + (t.min % 60); msg.textContent = t.msg; },
          onEnd: function (r) {
            if (r.ok) { res.appendChild(h('div', { class: 'okmsg', text: 'Framme efter 2 timmar med ' + r.energy + ' energi kvar! 🎉' })); res.appendChild(h('div', { class: 'row center' }, h('button', { class: 'btn green', text: 'Bygg energiprogrammet ▶', onclick: p3 }))); }
            else { fails.c3++; res.appendChild(h('div', { class: 'err', text: 'Mamma ran ur energi vid ' + Math.floor(r.min / 60) + ':' + (r.min % 60 < 10 ? '0' : '') + (r.min % 60) + '. Ät något oftare – försök igen!' })); res.appendChild(h('div', { class: 'row center' }, h('button', { class: 'btn orange', text: 'Försök igen ▶', onclick: c3 }), fails.c3 >= 2 ? h('button', { class: 'btn link', text: 'Hoppa över', onclick: p3 }) : null)); }
          } });
      });
    }
    function p3() {
      K.clearCleanups(); box.textContent = '';
      Farbror.set({ title: 'Bygg energiprogrammet', greeting: 'En variabel minns hur mycket energi Mamma har.', hints: ['Först: sätt energin till 100.', 'Sedan en slinga som upprepas 120 gånger – en gång per minut.', 'I slingan: minska energin, och OM den är låg, ät ett mellanmål.'], code: CODE3 });
      var log = h('div', { class: 'log', 'aria-live': 'polite' });
      var pz = K.puzzle({ title: 'Energi under hela promenaden', goal: 'Bygg: sätt energi till 100 – upprepa 120 gånger: minska energin med 1 – om energin är under 30, ät ett mellanmål.',
        pool: [{ id: 'set0', label: '📦 sätt energi till 0', cls: 'vr' }, { id: 'rep5', label: '🔁 upprepa 5 gånger', cls: 'ct' }, { id: 'dec', label: '➖ ändra energi med −1', cls: 'vr', ind: 1 }, { id: 'set100', label: '📦 sätt energi till 100', cls: 'vr' }, { id: 'rep120', label: '🔁 upprepa 120 gånger (minuter)', cls: 'ct' }, { id: 'ifLow', label: '❓ om energi < 30', cls: 'ct', ind: 1 }, { id: 'eat', label: '🍌 ät mellanmål (energi + 40)', cls: 'act', ind: 2 }],
        solution: ['set100', 'rep120', 'dec', 'ifLow', 'eat'], okText: 'Programmet håller Mamma pigg hela promenaden! 🎉',
        onRun: function (fin) {
          log.textContent = ''; var e = 100, m = 0; log.textContent = 'minut 0: energi 100\n';
          var iv = setInterval(function () {
            for (var k = 0; k < 4 && m < 120; k++) { m++; e--; if (e < 30) { e += 40; log.textContent += 'minut ' + m + ': Mamma delar ut ett mellanmål! energi ' + e + '\n'; } }
            log.scrollTop = log.scrollHeight;
            if (m >= 120) { clearInterval(iv); log.textContent += 'Framme! Energi kvar: ' + e; setTimeout(fin, 300); }
          }, 70); K.cleanups.push(function () { clearInterval(iv); });
        },
        onSolved: function () { nextBtn.style.display = ''; } });
      var nextBtn = h('button', { class: 'btn green', text: 'Framme! ⭐ Ta Mammas stjärna', style: 'display:none', onclick: function () { done[2] = true; finish(); } });
      box.appendChild(h('div', { class: 'card' }, hdr(2, done), pz.el, h('h3', { text: 'Utskrift' }), log, h('div', { class: 'row center', style: 'margin-top:.6rem' }, nextBtn)));
    }
    function finish() {
      K.clearCleanups(); box.textContent = ''; K.award('mamma');
      Farbror.set({ title: 'Promenaden klar', greeting: 'Snyggt jobbat! Nu har du använt händelser, slingor, villkor och variabler.', hints: [], code: CODE1.concat(CODE2, CODE3) });
      var extra = K.replik('Mamma');
      box.appendChild(h('div', { class: 'card' }, h('h2', { text: '🌲 Framme!' }), K.say('mamma', (K.kidName() ? 'Härligt, ' + K.kidName() + '! ' : 'Härligt! ') + 'Vi gick hela 2 timmar och ingen ramlade. Här är min stjärna!'),
        extra ? h('p', { class: 'chip', text: '💬 Mamma: ' + extra }) : null,
        h('p', { text: '⭐ Du har lärt dig: händelser (när något trycks), slingor (för alltid / upprepa), villkor (om … då) och variabler (energi).' }),
        h('div', { class: 'row center' }, h('button', { class: 'btn green', text: 'Till kartan ▶', onclick: function () { K.go('hub'); } }))));
    }
    main.appendChild(box); intro();
  };

  K.runGame = runGame; K.buildCourse = buildCourse;
})(window);
