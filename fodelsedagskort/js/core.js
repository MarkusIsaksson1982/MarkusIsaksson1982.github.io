/* Gemensamma hjälpfunktioner: DOM, tillstånd, spelloop, blockpussel. */
(function (root) {
  'use strict';
  var KEY = 'fodelsedagskort-2026';
  var K = { screens: {}, cleanups: [] };

  K.h = function (tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null || c === false) continue;
      if (Array.isArray(c)) c.forEach(function (cc) { if (cc != null && cc !== false) el.appendChild(typeof cc === 'string' ? document.createTextNode(cc) : cc); });
      else el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return el;
  };
  var h = K.h;

  /* ---------- tillstånd ---------- */
  K.state = { name: '', age: null, stars: { mamma: false, pappa: false, farfar: false, farmor: false }, wishes: { farfar: '', farmor: '' }, ext: null, finale: false, bonusDone: false };
  K.load = function () {
    try {
      var raw = root.localStorage.getItem(KEY);
      if (!raw) return;
      var d = JSON.parse(raw), s = K.state;
      if (typeof d.name === 'string') s.name = d.name.replace(/[<>]/g, '').slice(0, 20);
      var a = parseInt(d.age, 10); if (isFinite(a) && a >= 1 && a <= 120) s.age = a;
      if (d.stars) Object.keys(s.stars).forEach(function (k) { s.stars[k] = !!d.stars[k]; });
      if (d.wishes) ['farfar', 'farmor'].forEach(function (k) { if (typeof d.wishes[k] === 'string') s.wishes[k] = d.wishes[k].slice(0, 400); });
      if (d.ext && root.Ext) { var r = root.Ext.validate(JSON.stringify(d.ext)); if (r.ok) s.ext = r.value; }
      s.finale = !!d.finale; s.bonusDone = !!d.bonusDone;
    } catch (e) { /* ignorera trasig lagring */ }
  };
  K.save = function () { try { root.localStorage.setItem(KEY, JSON.stringify(K.state)); } catch (e) { } };
  K.reset = function () { try { root.localStorage.removeItem(KEY); } catch (e) { } };
  K.allStars = function () { var s = K.state.stars; return s.mamma && s.pappa && s.farfar && s.farmor; };
  K.award = function (k) { K.state.stars[k] = true; K.save(); K.renderStars(); };
  K.renderStars = function () {
    var el = document.getElementById('stars'); if (!el) return;
    el.textContent = '';
    ['mamma', 'pappa', 'farfar', 'farmor'].forEach(function (k) { el.appendChild(h('span', { class: K.state.stars[k] ? 'on' : '', text: '⭐', title: k })); });
  };
  K.kidName = function () { return K.state.name || ''; };
  K.ext = function () { return K.state.ext || { aktiviteter: [], mellanmal: [], hinder: [], repliker: [], bonusbana: null }; };
  K.replik = function (vem) {
    var l = K.ext().repliker.filter(function (r) { return r.vem === vem; });
    return l.length ? l[Math.floor(Math.random() * l.length)].text : null;
  };

  /* ---------- hjälpare ---------- */
  K.toast = function (msg) {
    var t = h('div', { class: 'toast', role: 'status', text: msg });
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600);
  };
  K.rng = function (seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
  K.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  K.canvas = function (w, hh) { var c = h('canvas', { class: 'stage', width: w || 640, height: hh || 360 }); return c; };
  K.portrait = function (who, w, hh) {
    var c = h('canvas', { width: (w || 74) * 2, height: (hh || 100) * 2 });
    var ctx = c.getContext('2d'); ctx.scale(2, 2);
    root.Chars.draw(ctx, who, (w || 74) / 2, (hh || 100) - 4, { scale: (hh || 100) / 112, t: 0.3, age: K.state.age });
    c.style.width = (w || 74) + 'px'; c.style.height = (hh || 100) + 'px';
    return c;
  };
  K.canvasXY = function (canvas, ev) {
    var r = canvas.getBoundingClientRect();
    return { x: (ev.clientX - r.left) * canvas.width / r.width, y: (ev.clientY - r.top) * canvas.height / r.height };
  };
  K.loop = function (fn) {
    var run = true, last = null, t = 0, id = null;
    function frame(ts) {
      if (!run) return;
      if (last == null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts; t += dt;
      try { fn(dt, t); } catch (e) { console.error(e); run = false; return; }
      id = requestAnimationFrame(frame);
    }
    id = requestAnimationFrame(frame);
    var o = { stop: function () { run = false; if (id) cancelAnimationFrame(id); } };
    K.cleanups.push(o.stop);
    return o;
  };
  K.clearCleanups = function () { K.cleanups.forEach(function (f) { try { f(); } catch (e) { } }); K.cleanups = []; };
  K.say = function (who, text, extraNode) {
    return h('div', { class: 'say' }, K.portrait(who, 74, 100), h('div', { class: 'bubble' }, h('b', { text: (root.Chars.NAMES[who] || who) + ': ' }), text, extraNode || null));
  };
  K.steps = function (labels, cur, done) {
    return h('div', { class: 'steps' }, labels.map(function (l, i) { return h('span', { class: i === cur ? 'on' : (done && done[i] ? 'done' : ''), text: l }); }));
  };

  /* Bakgrunder */
  K.bg = {};
  K.bg.sky = function (ctx, W, H, groundY, night) {
    var g = ctx.createLinearGradient(0, 0, 0, groundY);
    g.addColorStop(0, '#6ec3ff'); g.addColorStop(1, '#d8f1ff');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, groundY);
  };
  K.bg.tree = function (ctx, x, base, s, shade) {
    ctx.fillStyle = '#6b4423'; ctx.fillRect(x - 6 * s, base - 40 * s, 12 * s, 40 * s);
    var cols = shade ? ['#2f7a3a', '#2a6b33', '#3b8a45'] : ['#3b9a47', '#34853d', '#4fb257'];
    for (var i = 0; i < 3; i++) {
      var w = (46 - i * 11) * s;
      ctx.fillStyle = cols[i]; ctx.fillRect(x - w / 2, base - (50 + i * 24) * s, w, 26 * s);
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2; ctx.strokeRect(x - w / 2, base - (50 + i * 24) * s, w, 26 * s);
    }
  };
  K.bg.cloud = function (ctx, x, y, s) {
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    ctx.fillRect(x, y, 70 * s, 16 * s); ctx.fillRect(x + 12 * s, y - 12 * s, 40 * s, 14 * s);
  };

  K.confetti = function (canvas) {
    var ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height, ps = [], cols = ['#ff5a4f', '#ffbf00', '#59c059', '#4c97ff', '#9966ff', '#ff6fb5'];
    for (var i = 0; i < 90; i++) ps.push({ x: Math.random() * W, y: -Math.random() * H, vy: 60 + Math.random() * 120, vx: -20 + Math.random() * 40, c: cols[i % cols.length], s: 5 + Math.random() * 7, r: Math.random() * 6 });
    return function (dt) {
      ps.forEach(function (p) {
        p.y += p.vy * dt; p.x += p.vx * dt; p.r += dt * 4;
        if (p.y > H + 10) { p.y = -10; p.x = Math.random() * W; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6); ctx.restore();
      });
    };
  };

  /* ---------- Blockpussel ---------- */
  /* opts: {title, goal, pool:[{id,label,cls,ind}], solution:[id], onRun(finish), okText} */
  K.puzzle = function (opts) {
    var chosen = [], busy = false, solved = false;
    var msg = h('div', { class: 'muted', role: 'status', text: opts.goal || '' });
    var pool = h('div', { class: 'pool' }), prog = h('div', { class: 'prog' });
    var runBtn = h('button', { class: 'btn green', text: '▶ Kör' });
    var clr = h('button', { class: 'btn grey small', text: 'Rensa' });
    var byId = {}; opts.pool.forEach(function (b) { byId[b.id] = b; });
    function blockEl(b, handler) {
      var el = h('button', { class: 'blk ' + (b.cls || 'ct'), type: 'button', 'data-id': b.id, onclick: handler }, b.label);
      return el;
    }
    function render() {
      pool.textContent = ''; prog.textContent = '';
      opts.pool.forEach(function (b) {
        var el = blockEl(b, function () { if (busy || solved || chosen.indexOf(b.id) >= 0) return; chosen.push(b.id); render(); });
        if (chosen.indexOf(b.id) >= 0) { el.disabled = true; el.style.opacity = .35; }
        pool.appendChild(el);
      });
      if (!chosen.length) prog.appendChild(h('div', { class: 'empty', text: 'Tryck på blocken ovan för att bygga programmet här (tryck på ett block här för att ta bort det).' }));
      chosen.forEach(function (id) {
        var b = byId[id];
        var el = blockEl(b, function () { if (busy || solved) return; chosen.splice(chosen.indexOf(id), 1); render(); });
        el.classList.add('ind' + (b.ind || 0)); el.setAttribute('data-sel', id);
        prog.appendChild(el);
      });
    }
    function feedback() {
      var sol = opts.solution;
      var extra = chosen.filter(function (c) { return sol.indexOf(c) < 0; });
      if (extra.length) return 'Hmm, blocket «' + byId[extra[0]].label.replace(/^\S+\s/, '') + '» hör inte hemma i det här programmet. Prova att ta bort det.';
      if (chosen.length < sol.length) return 'Det saknas ' + (sol.length - chosen.length) + ' block. Läs målet en gång till!';
      return 'Rätt block – men ordningen blev fel. Fundera på vad som måste hända först.';
    }
    runBtn.addEventListener('click', function () {
      if (busy || solved) return;
      var ok = chosen.length === opts.solution.length && chosen.every(function (c, i) { return c === opts.solution[i]; });
      if (!ok) { msg.className = 'err'; msg.textContent = feedback(); return; }
      busy = true; msg.className = 'okmsg'; msg.textContent = 'Programmet kör…';
      var els = Array.prototype.slice.call(prog.querySelectorAll('.blk'));
      var i = 0;
      (function step() {
        els.forEach(function (e) { e.classList.remove('hl'); });
        if (i < els.length) { els[i].classList.add('hl'); i++; setTimeout(step, 420); return; }
        var fin = function () { busy = false; solved = true; msg.className = 'okmsg'; msg.textContent = opts.okText || 'Det funkar! 🎉'; if (opts.onSolved) opts.onSolved(); };
        if (opts.onRun) opts.onRun(fin); else fin();
      })();
    });
    clr.addEventListener('click', function () { if (busy || solved) return; chosen = []; msg.className = 'muted'; msg.textContent = opts.goal || ''; render(); });
    render();
    var el = h('div', {}, h('h3', { text: opts.title }), msg, h('div', { class: 'muted', text: 'Block att välja bland:' }), pool, h('div', { class: 'muted', text: 'Ditt program:' }), prog, h('div', { class: 'row', style: 'margin-top:.6rem' }, runBtn, clr));
    return { el: el, solveForMe: function () { chosen = opts.solution.slice(); render(); } };
  };

  root.K = K;
})(window);
