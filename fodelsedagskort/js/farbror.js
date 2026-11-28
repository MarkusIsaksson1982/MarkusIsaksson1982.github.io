/* Farbror: NPC-panel med tips och "Hur funkar koden?" (Block / Lua / Luau). */
(function (root) {
  'use strict';
  var h = K.h;
  var el = null, state = { hints: [], hi: -1, code: null, showCode: false, tab: 'block', entry: 0, title: '' };

  function entries() {
    var c = state.code;
    if (typeof c === 'function') c = c();
    return c || [];
  }
  function render() {
    if (!el) el = document.getElementById('farbror');
    el.textContent = '';
    el.classList.remove('hidden');
    var minimized = el.classList.contains('min');
    var tip = state.hi >= 0 ? state.hints[state.hi] : (state.greeting || 'Hej! Jag är Farbror. Fråga mig om du kör fast!');
    var body = h('div', { class: 'body' });
    body.appendChild(h('div', { class: 'tip bubble', text: tip }));
    var row = h('div', { class: 'row' });
    if (state.hints.length) row.appendChild(h('button', { class: 'btn yellow small', text: '💡 Tips (' + (Math.max(0, state.hi) + (state.hi < 0 ? 0 : 1)) + '/' + state.hints.length + ')', onclick: function () { state.hi = Math.min(state.hints.length - 1, state.hi + 1); render(); } }));
    if (entries().length) row.appendChild(h('button', { class: 'btn purple small', 'aria-expanded': String(state.showCode), text: '🧩 Hur funkar koden?', onclick: function () { state.showCode = !state.showCode; render(); } }));
    body.appendChild(row);
    if (state.showCode) {
      var list = entries();
      if (state.entry >= list.length) state.entry = 0;
      var cur = list[state.entry];
      var wrap = h('div', { class: 'code' });
      if (list.length > 1) wrap.appendChild(h('div', { class: 'tabs' }, list.map(function (e, i) { return h('button', { class: 'btn small grey' + (i === state.entry ? ' on' : ''), text: e.titel, onclick: function () { state.entry = i; render(); } }); })));
      wrap.appendChild(h('div', { class: 'tabs' }, [['block', 'Block'], ['lua', 'Lua'], ['luau', 'Luau']].map(function (t) {
        return h('button', { class: 'btn small grey' + (state.tab === t[0] ? ' on' : ''), text: t[1], onclick: function () { state.tab = t[0]; render(); } });
      })));
      wrap.appendChild(h('pre', { class: 'src', tabindex: '0' }, h('code', { text: cur[state.tab] || '' })));
      var note = state.tab === 'lua'
        ? 'Lua: vanligt Lua (t.ex. i spelmotorn LÖVE). Kör det på lua.org/demo.'
        : state.tab === 'luau' ? 'Luau: Roblox version av Lua. Här fungerar task.wait, Touched och TweenService.' : 'Block: så skulle det se ut i Scratch.';
      wrap.appendChild(h('p', { class: 'note muted', text: (cur.note ? cur.note + ' ' : '') + note }));
      body.appendChild(wrap);
    }
    el.appendChild(h('div', { class: 'card' },
      h('div', { class: 'head', role: 'button', tabindex: '0', 'aria-label': 'Visa eller dölj Farbror', onclick: toggleMin, onkeydown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleMin(); } } },
        K.portrait('farbror', 56, 76), h('div', {}, h('div', { class: 'nm', text: 'Farbror' }), h('div', { class: 'muted', text: state.title || 'Din kodkompis' })),
        h('span', { class: 'muted', style: 'margin-left:auto', text: window.innerWidth < 960 ? (minimized ? '▲' : '▼') : '' })),
      body));
  }
  function toggleMin() {
    if (window.innerWidth >= 960) return;
    el.classList.toggle('min'); render();
  }
  var F = {
    set: function (o) {
      el = document.getElementById('farbror');
      state.hints = o.hints || []; state.hi = -1; state.code = o.code || null; state.title = o.title || '';
      state.greeting = o.greeting || null; state.entry = 0;
      if (!o.keepCode) state.showCode = false;
      if (window.innerWidth < 960) el.classList.add('min');
      render();
    },
    refresh: function () { if (el && !el.classList.contains('hidden')) render(); },
    hide: function () { el = el || document.getElementById('farbror'); el.classList.add('hidden'); },
    say: function (t) { state.greeting = t; state.hi = -1; render(); }
  };
  document.addEventListener('click', function (e) {
    if (window.innerWidth >= 960 || !el || el.classList.contains('min') || el.classList.contains('hidden')) return;
    var path = e.composedPath ? e.composedPath() : []; if (path.indexOf(el) < 0 && !el.contains(e.target)) { el.classList.add('min'); render(); }
  });
  root.Farbror = F;
})(window);
