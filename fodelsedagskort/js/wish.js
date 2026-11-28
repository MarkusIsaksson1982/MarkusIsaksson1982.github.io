/* Wish: tolkar fri svensk text ("Farfar skapar musik…", "Farmor pysslar hemma…") till ett litet skript med nyckelord.
   Ingen AI. Genererar även Block-, Lua- och Luau-text. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Wish = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // stems: slutar med $ = hela ordet, annars ordprefix
  var ACTIONS = [
    { id: 'gå', fn: 'ga', label: 'gå en promenad', emoji: '🚶', stems: ['gå$', 'går$', 'gick$', 'promenera', 'vandra', 'spatsera', 'traska'], block: 'gå 10 steg', lua: 'går' },
    { id: 'hoppa', fn: 'hoppa', label: 'hoppa', emoji: '🦘', stems: ['hopp', 'studsa'], block: 'hoppa', lua: 'hoppar' },
    { id: 'dansa', fn: 'dansa', label: 'dansa', emoji: '💃', stems: ['dans', 'snurra', 'twist'], block: 'dansa', lua: 'dansar' },
    { id: 'vinka', fn: 'vinka', label: 'vinka', emoji: '👋', stems: ['vink', 'hälsa', 'säga hej'], block: 'vinka', lua: 'vinkar' },
    { id: 'fiska', fn: 'fiska', label: 'fiska', emoji: '🎣', stems: ['fisk', 'meta$', 'metar$'], block: 'fiska', lua: 'fiskar' },
    { id: 'läsa', fn: 'lasa', label: 'läsa', emoji: '📖', stems: ['läs', 'bok', 'tidning'], block: 'läsa', lua: 'läser' },
    { id: 'baka', fn: 'baka', label: 'baka', emoji: '🧁', stems: ['baka$', 'bakar', 'bakad', 'bakat', 'bakning', 'bulle', 'bullar', 'kaka', 'kakor', 'kanelbulle'], block: 'baka', lua: 'bakar' },
    { id: 'fika', fn: 'fika', label: 'fika', emoji: '☕', stems: ['fika', 'kaffe', 'te$'], block: 'fika', lua: 'fikar' },
    { id: 'äta', fn: 'ata', label: 'äta', emoji: '🍽️', stems: ['ät', 'mat$', 'maten$', 'lunch', 'middag', 'smaka'], block: 'äta', lua: 'äter' },
    { id: 'plantera', fn: 'plantera', label: 'plantera', emoji: '🌱', stems: ['plant', 'odla', 'trädgård', 'blomm', 'vattna', 'gräv'], block: 'plantera', lua: 'planterar' },
    { id: 'sjunga', fn: 'sjunga', label: 'sjunga', emoji: '🎵', stems: ['sjung', 'sång', 'nynna'], block: 'sjunga', lua: 'sjunger' },
    { id: 'sova', fn: 'sova', label: 'ta en tupplur', emoji: '😴', stems: ['sov', 'vila', 'tupplur', 'lägga sig'], block: 'sova', lua: 'sover' },
    { id: 'cykla', fn: 'cykla', label: 'cykla', emoji: '🚲', stems: ['cykl'], block: 'cykla', lua: 'cyklar' },
    { id: 'sticka', fn: 'sticka', label: 'sticka', emoji: '🧶', stems: ['stick', 'virka', 'sy$'], block: 'sticka', lua: 'stickar' },
    { id: 'skratta', fn: 'skratta', label: 'skratta', emoji: '😄', stems: ['skratt', 'skämt', 'busa'], block: 'skratta', lua: 'skrattar' },
    { id: 'spela', fn: 'spela', label: 'spela ett spel', emoji: '🎲', stems: ['spel$', 'spelkväll', 'kort$', 'kortspel', 'schack', 'pingis', 'brädspel'], block: 'spela', lua: 'spelar' },
    { id: 'pyssla', fn: 'pyssla', label: 'pyssla', emoji: '✂️', stems: ['pyssl', 'hantverk'], block: 'pyssla', lua: 'pysslar' },
    { id: 'klippa', fn: 'klippa', label: 'klippa', emoji: '✂️', stems: ['klipp', 'sax'], block: 'klippa', lua: 'klipper' },
    { id: 'limma', fn: 'limma', label: 'limma', emoji: '🧴', stems: ['limma$', 'limmar', 'limmat', 'limmade', 'klistra', 'lim$'], block: 'limma', lua: 'limmar' },
    { id: 'måla', fn: 'mala', label: 'måla', emoji: '🎨', stems: ['måla$', 'målar', 'målat', 'målade', 'pensel', 'färga'], block: 'måla', lua: 'målar' },
    { id: 'dekorera', fn: 'dekorera', label: 'dekorera', emoji: '⭐', stems: ['dekor', 'pynta', 'utsmycka'], block: 'dekorera', lua: 'dekorerar' },
    { id: 'musik', fn: 'musik', label: 'spela musik', emoji: '🎼', stems: ['musik', 'piano', 'gitarr', 'trumma', 'trummor', 'melodi', 'rytm', 'komponera', 'ackord', 'skapa musik', 'låt$', 'låten', 'låtar', 'takt$', 'takten', 'noterna', 'noter$'], block: 'spela musik', lua: 'spelar musik' }
  ];
  var CONDS = {
    regnar: { re: /regn/, text: 'det regnar' },
    trott: { re: /trött|trott|sömnig/, text: 'hen är trött' },
    solen: { re: /solen skin|soligt|(^|[^a-zåäö])sol($|[^a-zåäö])/, text: 'solen skiner' },
    hungrig: { re: /hungr/, text: 'hen är hungrig' },
    kallt: { re: /kallt|kyligt|fryser|(^|[^a-zåäö])kall($|[^a-zåäö])/, text: 'det är kallt' },
    varmt: { re: /varmt|hett|(^|[^a-zåäö])varm($|[^a-zåäö])/, text: 'det är varmt' }
  };
  var NUM = { en: 1, ett: 1, två: 2, tre: 3, fyra: 4, fem: 5, sex: 6, sju: 7, åtta: 8, nio: 9, tio: 10 };
  var FOREVER = /(hela tiden|om och om igen|för evigt|i all evighet|varje dag|alltid)/;
  var L = '[a-zåäö0-9]';

  ACTIONS.forEach(function (a) {
    a.res = a.stems.map(function (s) {
      var whole = s.charAt(s.length - 1) === '$'; if (whole) s = s.slice(0, -1);
      return new RegExp('(?:^|[^a-zåäö0-9])' + s + (whole ? '(?![a-zåäö0-9])' : ''));
    });
  });
  function findAction(clause) {
    var best = null, bestIdx = 1e9;
    ACTIONS.forEach(function (a) {
      a.res.forEach(function (re) {
        var m = re.exec(clause);
        if (m && m.index < bestIdx) { bestIdx = m.index; best = a; }
      });
    });
    return best;
  }
  function findCond(clause) {
    if (!/(^|\s)(om|när|ifall)\s/.test(clause)) return null;
    var keys = Object.keys(CONDS);
    for (var i = 0; i < keys.length; i++) if (CONDS[keys[i]].re.test(clause)) return keys[i];
    return null;
  }
  function findTimes(clause) {
    var m = /(^|\s)(\d+|en|ett|två|tre|fyra|fem|sex|sju|åtta|nio|tio)\s*(gånger|gång|ggr)/.exec(clause);
    if (!m) return null;
    var n = /^\d+$/.test(m[2]) ? parseInt(m[2], 10) : NUM[m[2]];
    return n >= 2 && n <= 10 ? n : null;
  }

  function parse(text, who) {
    var raw = String(text == null ? '' : text).trim();
    var script = { who: who || 'Hen', steps: [], loop: null, fallbackText: null, conds: [] };
    if (!raw) { script.steps = [{ type: 'say', text: 'Hej!' }]; return script; }
    var lower = raw.toLowerCase();
    if (FOREVER.test(lower)) { script.loop = { kind: 'forever' }; lower = lower.replace(new RegExp(FOREVER.source, 'g'), ' '); }
    var clauses = lower.split(/[.,;!?\n]+|\s(?:och|sedan|därefter|efter det|så|men)\s/).map(function (c) { return c.trim(); }).filter(Boolean);
    var pending = null;
    clauses.forEach(function (c) {
      var act = findAction(c), cond = findCond(c), n = findTimes(c);
      if (!act) {
        if (cond) pending = cond;
        else if (n && !script.loop) script.loop = { kind: 'times', n: n };
        return;
      }
      var step = { type: 'act', act: act.id }; if (n) step.times = n;
      var cc = cond || pending; pending = null;
      if (cc) { if (script.conds.indexOf(cc) < 0) script.conds.push(cc); step = { type: 'if', cond: cc, then: [step] }; }
      script.steps.push(step);
    });
    if (script.steps.length > 8) script.steps = script.steps.slice(0, 8);
    if (!script.steps.length) { script.fallbackText = raw.slice(0, 60); script.steps = [{ type: 'say', text: script.fallbackText }]; script.loop = null; script.conds = []; }
    return script;
  }

  function act(id) { for (var i = 0; i < ACTIONS.length; i++) if (ACTIONS[i].id === id) return ACTIONS[i]; return { id: id, fn: 'gor', label: id, emoji: '✨', block: id, lua: id }; }
  function escapeLuaString(s) { return String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/[\r\n]+/g, ' '); }
  function usedActs(script) {
    var seen = {}, list = [];
    (function walk(steps) { steps.forEach(function (s) { if (s.type === 'act' && !seen[s.act]) { seen[s.act] = 1; list.push(act(s.act)); } else if (s.type === 'if') walk(s.then); }); })(script.steps);
    return list;
  }
  function pad(n, tab) { return new Array(n + 1).join(tab); }

  function toBlocks(script) {
    var out = ['när grön flagga klickas'], ind = 0;
    if (script.loop && script.loop.kind === 'forever') { out.push('för alltid'); ind = 1; }
    else if (script.loop && script.loop.kind === 'times') { out.push('upprepa ' + script.loop.n + ' gånger'); ind = 1; }
    function emit(steps, d) {
      steps.forEach(function (s) {
        var p = pad(d, '  ');
        if (s.type === 'say') out.push(p + 'säg "' + s.text.replace(/"/g, "'") + '" i 2 sekunder');
        else if (s.type === 'if') { out.push(p + 'om <' + s.cond + '> då'); emit(s.then, d + 1); }
        else if (s.times) { out.push(p + 'upprepa ' + s.times + ' gånger'); out.push(p + '  ' + act(s.act).block); }
        else out.push(p + act(s.act).block);
      });
    }
    emit(script.steps, ind);
    return out.join('\n');
  }

  function gen(script, who, luau) {
    var tab = luau ? '\t' : '  ', out = [], name = who || script.who || 'Hen';
    script.conds.forEach(function (c) { out.push('local ' + c + ' = true -- ändra till false för att testa'); });
    if (script.conds.length) out.push('');
    usedActs(script).forEach(function (a) {
      out.push('local function ' + a.fn + '()');
      out.push(tab + 'print("' + escapeLuaString(name + ' ' + a.lua + '!') + '")');
      if (luau) out.push(tab + 'task.wait(1)');
      out.push('end');
    });
    if (out.length) out.push('');
    var d = 0;
    if (script.loop && script.loop.kind === 'forever') { out.push(luau ? 'while true do' : 'for varv = 1, 3 do -- 3 varv så att programmet tar slut'); d = 1; }
    else if (script.loop && script.loop.kind === 'times') { out.push('for varv = 1, ' + script.loop.n + ' do'); d = 1; }
    function emit(steps, dd) {
      steps.forEach(function (s) {
        var p = pad(dd, tab);
        if (s.type === 'say') { out.push(p + 'print("' + escapeLuaString(s.text) + '")'); if (luau) out.push(p + 'task.wait(1)'); }
        else if (s.type === 'if') { out.push(p + 'if ' + s.cond + ' then'); emit(s.then, dd + 1); out.push(p + 'end'); }
        else if (s.times) { out.push(p + 'for i = 1, ' + s.times + ' do'); out.push(p + tab + act(s.act).fn + '()'); out.push(p + 'end'); }
        else out.push(p + act(s.act).fn + '()');
      });
    }
    emit(script.steps, d);
    if (d) out.push('end');
    return out.join('\n');
  }
  function toLua(script, who) { return gen(script, who, false); }
  function toLuau(script, who) { return gen(script, who, true); }

  function describe(script) {
    var who = script.who || 'Hen', out = [];
    var CT = { regnar: 'det regnar', trott: 'hen är trött', solen: 'solen skiner', hungrig: 'hen är hungrig', kallt: 'det är kallt', varmt: 'det är varmt' };
    (function emit(steps) {
      steps.forEach(function (s) {
        if (s.type === 'say') out.push(who + ' säger: “' + s.text + '”');
        else if (s.type === 'if') out.push('Om ' + CT[s.cond] + ': ' + who + ' ' + act(s.then[0].act).lua);
        else out.push(who + ' ' + act(s.act).lua + (s.times ? ' ' + s.times + ' gånger' : ''));
      });
    })(script.steps);
    if (script.loop && script.loop.kind === 'forever') out.push('…och sedan om och om igen, för alltid ∞');
    else if (script.loop && script.loop.kind === 'times') out.push('…och hela programmet upprepas ' + script.loop.n + ' gånger');
    return out;
  }

  return { ACTIONS: ACTIONS, parse: parse, toBlocks: toBlocks, toLua: toLua, toLuau: toLuau, describe: describe, escapeLuaString: escapeLuaString };
});
