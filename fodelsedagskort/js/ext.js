/* Tilläggsformat för Pappas egna idéer (fodelsedagskort-ext-1).
   Strikt validering. Ingen eval, inga dynamiska skript – bara data. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Ext = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var SCHEMA_ID = 'fodelsedagskort-ext-1';
  var MAX_INPUT = 9000;
  var RORELSER = ['sitta', 'hoppa', 'dansa', 'snurra', 'ga', 'strack'];
  var HINDERTYPER = ['rot', 'is', 'lera', 'sten'];
  var BANTYPER = ['rot', 'is', 'lera', 'sten', 'lucka', 'stjarna'];
  var VEM = ['Mamma', 'Pappa', 'Farbror', 'Farfar', 'Farmor'];
  var RESERVERADE_ID = ['kaffe', 'jobba', 'saga', 'tv', 'pingis'];
  var TOP_KEYS = ['schema', 'titel', 'aktiviteter', 'mellanmal', 'hinder', 'repliker', 'bonusbana'];
  var CONTENT_KEYS = ['aktiviteter', 'mellanmal', 'hinder', 'repliker', 'bonusbana'];

  function isObj(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  function stripFence(text) {
    var t = String(text).trim();
    var m = /^```[a-zA-Z]*\s*\n([\s\S]*?)\n?```$/.exec(t);
    return m ? m[1].trim() : t;
  }

  function Checker() {
    this.fel = [];
  }
  Checker.prototype.add = function (path, msg) {
    if (this.fel.length < 6) this.fel.push('«' + path + '»: ' + msg);
  };
  Checker.prototype.keys = function (o, allowed, required, path) {
    var self = this;
    Object.keys(o).forEach(function (k) {
      if (allowed.indexOf(k) < 0) self.add(path ? path + '.' + k : k, 'okänt fält. Tillåtna fält här: ' + allowed.join(', ') + '.');
    });
    required.forEach(function (k) {
      if (!has(o, k)) self.add(path ? path + '.' + k : k, 'saknas (måste finnas).');
    });
  };
  Checker.prototype.str = function (v, path, min, max, opt) {
    if (v === undefined && opt) return undefined;
    if (typeof v !== 'string') { this.add(path, 'ska vara text.'); return undefined; }
    var t = v.trim();
    if (t.length < min) { this.add(path, 'är för kort (minst ' + min + ' tecken).'); return undefined; }
    if (t.length > max) { this.add(path, 'är för långt (max ' + max + ' tecken, nu ' + t.length + ').'); return undefined; }
    if (/[\u0000-\u001f\u007f<>]/.test(t)) { this.add(path, 'innehåller tecken som inte är tillåtna (< > eller styrtecken).'); return undefined; }
    return t;
  };
  Checker.prototype.id = function (v, path, seen) {
    var t = this.str(v, path, 1, 16);
    if (t === undefined) return undefined;
    if (!/^[a-z0-9_]+$/.test(t)) { this.add(path, 'ska bara ha små bokstäver a–z (utan å, ä, ö), siffror och _.'); return undefined; }
    if (RESERVERADE_ID.indexOf(t) >= 0) { this.add(path, 'id:t "' + t + '" används redan i spelet – välj ett annat.'); return undefined; }
    if (seen[t]) { this.add(path, 'id:t "' + t + '" används två gånger.'); return undefined; }
    seen[t] = true;
    return t;
  };
  Checker.prototype.emoji = function (v, path) {
    var t = this.str(v, path, 1, 8);
    if (t === undefined) return undefined;
    if (/[A-Za-z0-9&"'`\\]/.test(t)) { this.add(path, 'ska vara en emoji (t.ex. 🎸), inte bokstäver eller siffror.'); return undefined; }
    return t;
  };
  Checker.prototype.oneOf = function (v, path, list) {
    if (list.indexOf(v) < 0) { this.add(path, 'ska vara en av: ' + list.join(', ') + '.'); return undefined; }
    return v;
  };
  Checker.prototype.int = function (v, path, min, max, opt) {
    if (v === undefined && opt) return undefined;
    if (typeof v !== 'number' || !isFinite(v) || Math.floor(v) !== v) { this.add(path, 'ska vara ett heltal.'); return undefined; }
    if (v < min || v > max) { this.add(path, 'ska vara mellan ' + min + ' och ' + max + '.'); return undefined; }
    return v;
  };
  Checker.prototype.arr = function (v, path, min, max) {
    if (!Array.isArray(v)) { this.add(path, 'ska vara en lista [ ... ].'); return null; }
    if (v.length < min) { this.add(path, 'ska ha minst ' + min + ' poster.'); return null; }
    if (v.length > max) { this.add(path, 'får ha högst ' + max + ' poster (nu ' + v.length + ').'); return null; }
    return v;
  };

  function validate(input) {
    var out = { ok: false, fel: [], value: null };
    if (typeof input !== 'string') { out.fel.push('Klistra in text i rutan.'); return out; }
    var raw = stripFence(input);
    if (!raw) { out.fel.push('Rutan är tom. Klistra in det Claude svarade.'); return out; }
    if (raw.length > MAX_INPUT) { out.fel.push('Texten är för lång (max ' + MAX_INPUT + ' tecken).'); return out; }
    var data;
    try { data = JSON.parse(raw); } catch (e) {
      out.fel.push('Det där ser inte ut som riktig JSON. Be Claude svara med bara ett JSON-block (börjar med { och slutar med }) och försök igen.');
      return out;
    }
    if (!isObj(data)) { out.fel.push('Översta nivån måste vara ett objekt { ... }.'); return out; }
    var c = new Checker();
    c.keys(data, TOP_KEYS, ['schema'], '');
    if (has(data, 'schema') && data.schema !== SCHEMA_ID) c.add('schema', 'ska vara exakt "' + SCHEMA_ID + '".');
    var v = { schema: SCHEMA_ID, titel: 'Pappas tillägg', aktiviteter: [], mellanmal: [], hinder: [], repliker: [], bonusbana: null };
    var t = c.str(data.titel, 'titel', 1, 40, true);
    if (t) v.titel = t;

    if (has(data, 'aktiviteter')) {
      var seenA = {};
      var a = c.arr(data.aktiviteter, 'aktiviteter', 1, 6);
      (a || []).forEach(function (it, i) {
        var p = 'aktiviteter[' + i + ']';
        if (!isObj(it)) { c.add(p, 'ska vara ett objekt { ... }.'); return; }
        c.keys(it, ['id', 'namn', 'emoji', 'text', 'rorelse', 'pepp'], ['id', 'namn', 'emoji', 'text', 'rorelse'], p);
        var o = {
          id: c.id(it.id, p + '.id', seenA), namn: c.str(it.namn, p + '.namn', 2, 24),
          emoji: c.emoji(it.emoji, p + '.emoji'), text: c.str(it.text, p + '.text', 3, 80),
          rorelse: c.oneOf(it.rorelse, p + '.rorelse', RORELSER),
          pepp: c.int(it.pepp, p + '.pepp', -3, 5, true)
        };
        if (o.pepp === undefined) o.pepp = 1;
        v.aktiviteter.push(o);
      });
    }
    if (has(data, 'mellanmal')) {
      var seenM = {};
      var m = c.arr(data.mellanmal, 'mellanmal', 1, 6);
      (m || []).forEach(function (it, i) {
        var p = 'mellanmal[' + i + ']';
        if (!isObj(it)) { c.add(p, 'ska vara ett objekt { ... }.'); return; }
        c.keys(it, ['id', 'namn', 'emoji', 'energi', 'text'], ['id', 'namn', 'emoji', 'energi'], p);
        v.mellanmal.push({
          id: c.id(it.id, p + '.id', seenM), namn: c.str(it.namn, p + '.namn', 2, 24),
          emoji: c.emoji(it.emoji, p + '.emoji'), energi: c.int(it.energi, p + '.energi', 5, 40),
          text: c.str(it.text, p + '.text', 3, 60, true) || ''
        });
      });
    }
    if (has(data, 'hinder')) {
      var seenH = {};
      var h = c.arr(data.hinder, 'hinder', 1, 4);
      (h || []).forEach(function (it, i) {
        var p = 'hinder[' + i + ']';
        if (!isObj(it)) { c.add(p, 'ska vara ett objekt { ... }.'); return; }
        c.keys(it, ['id', 'namn', 'emoji', 'typ'], ['id', 'namn', 'emoji', 'typ'], p);
        v.hinder.push({
          id: c.id(it.id, p + '.id', seenH), namn: c.str(it.namn, p + '.namn', 2, 24),
          emoji: c.emoji(it.emoji, p + '.emoji'), typ: c.oneOf(it.typ, p + '.typ', HINDERTYPER)
        });
      });
    }
    if (has(data, 'repliker')) {
      var r = c.arr(data.repliker, 'repliker', 1, 12);
      (r || []).forEach(function (it, i) {
        var p = 'repliker[' + i + ']';
        if (!isObj(it)) { c.add(p, 'ska vara ett objekt { ... }.'); return; }
        c.keys(it, ['vem', 'text'], ['vem', 'text'], p);
        v.repliker.push({ vem: c.oneOf(it.vem, p + '.vem', VEM), text: c.str(it.text, p + '.text', 3, 100) });
      });
    }
    if (has(data, 'bonusbana')) {
      var b = data.bonusbana;
      if (!isObj(b)) c.add('bonusbana', 'ska vara ett objekt { ... }.');
      else {
        c.keys(b, ['namn', 'hinder'], ['namn', 'hinder'], 'bonusbana');
        var bn = c.str(b.namn, 'bonusbana.namn', 2, 30);
        var bl = c.arr(b.hinder, 'bonusbana.hinder', 3, 16);
        var list = [];
        (bl || []).forEach(function (it, i) {
          var p = 'bonusbana.hinder[' + i + ']';
          if (!isObj(it)) { c.add(p, 'ska vara ett objekt { ... }.'); return; }
          c.keys(it, ['typ', 'avstand'], ['typ', 'avstand'], p);
          list.push({ typ: c.oneOf(it.typ, p + '.typ', BANTYPER), avstand: c.int(it.avstand, p + '.avstand', 1, 4) });
        });
        v.bonusbana = { namn: bn, hinder: list };
      }
    }
    var anyContent = CONTENT_KEYS.some(function (k) { return has(data, k); });
    if (!anyContent && !c.fel.length) c.add('(innehåll)', 'tillägget är tomt. Lägg till minst en av: ' + CONTENT_KEYS.join(', ') + '.');
    if (c.fel.length) { out.fel = c.fel; return out; }
    out.ok = true; out.value = v; return out;
  }

  function summary(v) {
    var p = [];
    if (v.aktiviteter.length) p.push(v.aktiviteter.length + ' aktivitet(er) för Pappa');
    if (v.mellanmal.length) p.push(v.mellanmal.length + ' mellanmål');
    if (v.hinder.length) p.push(v.hinder.length + ' hinder');
    if (v.repliker.length) p.push(v.repliker.length + ' repliker');
    if (v.bonusbana) p.push('en egen bonusbana (“' + v.bonusbana.namn + '”)');
    return p.join(', ');
  }

  var EXAMPLE = {
    schema: SCHEMA_ID, titel: 'Pappas egna idéer',
    aktiviteter: [{ id: 'gitarr', namn: 'Spela gitarr', emoji: '🎸', text: 'Pappa spelar gitarr och sjunger lite falskt.', rorelse: 'dansa', pepp: 3 }],
    mellanmal: [{ id: 'kanelbulle', namn: 'Kanelbulle', emoji: '🥐', energi: 30, text: 'Mammas bästa kanelbulle!' }],
    hinder: [{ id: 'kvist', namn: 'Stor kvist', emoji: '🪵', typ: 'rot' }],
    repliker: [{ vem: 'Farbror', text: 'Bra jobbat! Du kodar som en riktig proffs.' }],
    bonusbana: { namn: 'Pappas kluriga bana', hinder: [{ typ: 'rot', avstand: 2 }, { typ: 'lucka', avstand: 2 }, { typ: 'stjarna', avstand: 1 }, { typ: 'is', avstand: 2 }] }
  };

  var SCHEMA_DOC = [
    '{',
    '  "schema": "fodelsedagskort-ext-1",          // krävs, exakt så här',
    '  "titel": "text, 1–40 tecken",               // valfri',
    '  "aktiviteter": [                            // valfri, 1–6 st: nya saker Pappa kan göra',
    '    { "id": "gitarr",                         //   a–z, 0–9, _  (högst 16 tecken, unikt)',
    '      "namn": "Spela gitarr",                 //   2–24 tecken (visas på blocket)',
    '      "emoji": "🎸",                          //   en emoji',
    '      "text": "Pappa spelar gitarr.",         //   3–80 tecken (berättartext)',
    '      "rorelse": "dansa",                     //   sitta | hoppa | dansa | snurra | ga | strack',
    '      "pepp": 3 }                             //   heltal -3..5 (valfri, standard 1)',
    '  ],',
    '  "mellanmal": [                              // valfri, 1–6 st: nya snacks på skogspromenaden',
    '    { "id": "bulle", "namn": "Kanelbulle", "emoji": "🥐",',
    '      "energi": 30,                           //   heltal 5–40',
    '      "text": "Mammas bästa!" }               //   3–60 tecken, valfri',
    '  ],',
    '  "hinder": [                                 // valfri, 1–4 st: nya hinder i "Halkan"',
    '    { "id": "kvist", "namn": "Stor kvist", "emoji": "🪵",',
    '      "typ": "rot" }                          //   rot | is | lera | sten',
    '  ],',
    '  "repliker": [                               // valfri, 1–12 st: egna repliker',
    '    { "vem": "Farbror",                       //   Mamma | Pappa | Farbror | Farfar | Farmor',
    '      "text": "Bra kodat!" }                  //   3–100 tecken',
    '  ],',
    '  "bonusbana": {                              // valfri: en egen bana i bonus-obbyn',
    '    "namn": "Pappas bana",                    //   2–30 tecken',
    '    "hinder": [                               //   3–16 st, i ordning från start',
    '      { "typ": "rot", "avstand": 2 }          //   typ: rot | is | lera | sten | lucka | stjarna',
    '    ]                                         //   avstand: heltal 1–4 (hur långt från förra)',
    '  }',
    '}'
  ].join('\n');

  var RULES = [
    'Svara med EXAKT ett JSON-block och ingen annan text efter det.',
    'Inga kommentarer (// ...) i JSON, inga extra fält, inga avslutande kommatecken.',
    'id får bara innehålla a–z (utan å, ä, ö), 0–9 och _ och måste vara unika. Använd inte id:na kaffe, jobba, saga, tv, pingis.',
    'All text som visas ska vara på svenska, barnvänlig och snäll.',
    'Inga länkar, ingen HTML, inga tecken < eller >.'
  ];

  var LEVELS = {
    1: {
      namn: 'Nivå 1 – Snabbt och enkelt',
      mal: 'Ge Pappa 2 egna aktiviteter, 2 egna mellanmål och 3 repliker. Inget annat.',
      fraga: 'Ställ först 3 korta frågor om mina egna intressen och vad barnet gillar, vänta på mina svar, och skriv sedan JSON.'
    },
    2: {
      namn: 'Nivå 2 – Mer egen design',
      mal: 'Ge Pappa 4 egna aktiviteter (olika "rorelse"), 3 mellanmål, 2 egna hinder och 6 repliker som förstärker en gemensam tema-historia.',
      fraga: 'Ställ först 4 frågor om vad som är roligt och specifikt för just oss (hobbyer, skämt, mat, platser). Föreslå sedan ett tema och be mig godkänna det innan du skriver JSON.'
    },
    3: {
      namn: 'Nivå 3 – Maxad och ambitiös',
      mal: 'Gör ett komplett tillägg: 6 aktiviteter, 6 mellanmål, 4 hinder, 12 repliker (minst 2 per person) och en bonusbana med 12–16 hinder som får svårare mot slutet, med både "lucka" och "stjarna". Allt ska hänga ihop i ett tema.',
      fraga: 'Ställ först 5 frågor för att få fram en personlig berättelse. Gör sedan en kort plan (tema, rollfördelning, banans dramaturgi) och vänta på mitt OK innan du skriver JSON.'
    }
  };

  function promptFor(level) {
    var L = LEVELS[level];
    return [
      '<uppdrag>',
      'Jag är pappa och bygger ett digitalt födelsedagskort till mitt barn på 11 år (ett litet webbspel på svenska med kodutmaningar i Scratch-stil, Lua och Luau/Roblox). Du ska skapa ett tillägg i ett strikt JSON-format som jag klistrar in i spelet.',
      L.mal,
      '</uppdrag>',
      '',
      '<arbetssätt>',
      L.fraga,
      'Utgå från mina svar och mina egna idéer, inte generiska exempel. Håll det lekfullt, kort och barnvänligt (11 år).',
      '</arbetssätt>',
      '',
      '<format>',
      SCHEMA_DOC,
      '</format>',
      '',
      '<regler>',
      RULES.map(function (r) { return '- ' + r; }).join('\n'),
      '</regler>',
      '',
      '<kontroll>',
      'Innan du svarar: gå igenom varje fält och kontrollera längder, tillåtna värden och att id:na är unika. Skriv sedan bara JSON-blocket (```json ... ```) och efter det en enda rad på svenska som sammanfattar vad du lade till.',
      '</kontroll>'
    ].join('\n');
  }

  return {
    SCHEMA_ID: SCHEMA_ID, validate: validate, summary: summary, promptFor: promptFor, LEVELS: LEVELS,
    SCHEMA_DOC: SCHEMA_DOC, EXAMPLE: EXAMPLE, RORELSER: RORELSER, HINDERTYPER: HINDERTYPER, BANTYPER: BANTYPER,
    stripFence: stripFence
  };
});
