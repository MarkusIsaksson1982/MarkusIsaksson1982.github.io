/* Intro, briefing för Pappa, karta, final, bonus-obby och start. */
(function (root) {
  'use strict';
  var h = K.h, W = 640, H = 360;
  var mainEl = null;

  K.go = function (id) {
    K.clearCleanups(); mainEl.textContent = '';
    Farbror.hide();
    var fn = K.screens[id]; if (!fn) fn = K.screens.intro;
    K.current = id; fn(mainEl);
    window.scrollTo(0, 0); mainEl.focus({ preventScroll: true });
  };

  function lineup(cv, who, opts) {
    var ctx = cv.getContext('2d'), xs = who.map(function (w, i) { return 70 + i * (cv.width - 140) / Math.max(1, who.length - 1); });
    return K.loop(function (dt, t) {
      var g = ctx.createLinearGradient(0, 0, 0, cv.height); g.addColorStop(0, '#8fd3ff'); g.addColorStop(1, '#e6f6ff'); ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height);
      var gy = cv.height - 70;
      K.bg.cloud(ctx, (t * 12) % (cv.width + 120) - 100, 40, 1);
      for (var i = 0; i < 9; i++) K.bg.tree(ctx, i * 85 + 10, gy + 6, 0.8, i % 2);
      ctx.fillStyle = '#58b447'; ctx.fillRect(0, gy, cv.width, 70);
      for (i = 0; i < 12; i++) { ctx.fillStyle = i % 2 ? '#4fa83f' : '#58b447'; ctx.fillRect(i * 60, gy, 30, 70); }
      who.forEach(function (w, i) { Chars.draw(ctx, w, xs[i], gy + 50, { pose: (opts && opts.pose) || (Math.floor(t * 0.5 + i) % 4 === 0 ? 'wave' : ''), t: t + i, age: K.state.age, scale: 1.25 }); });
    });
  }
  function ageText() { var a = K.state.age; return a ? a + '-årsdagen' : 'födelsedagen'; }
  function greet() { return K.state.name ? 'Grattis ' + K.state.name + '!' : 'Grattis på födelsedagen!'; }

  /* ---------- Intro ---------- */
  K.screens.intro = function (main) {
    var cv = K.canvas(640, 260); lineup(cv, ['pappa', 'mamma', 'barn', 'farfar', 'farmor', 'farbror']);
    var name = h('input', { type: 'text', id: 'nm', maxlength: '20', autocomplete: 'off', placeholder: 'Skriv ett namn (valfritt)', value: K.state.name || '' });
    var age = h('input', { type: 'number', id: 'ag', min: '1', max: '120', inputmode: 'numeric', placeholder: 'Ålder (valfritt)', value: K.state.age || '' });
    function start() {
      K.state.name = name.value.replace(/[<>]/g, '').trim().slice(0, 20);
      var a = parseInt(age.value, 10); K.state.age = (isFinite(a) && a >= 1 && a <= 120) ? a : null;
      K.save(); K.go('hub');
    }
    main.appendChild(h('div', { class: 'card' }, h('h2', { text: '🎂 Ett födelsedagskort med kod!' }), cv,
      h('p', { text: 'Hej! Det här kortet är ett litet spel där hela familjen är med. Du hjälper Mamma, Pappa, Farfar och Farmor – och Farbror är din kodkompis. Det tar ungefär 10–15 minuter.' }),
      h('label', { class: 'f', for: 'nm', text: 'Vem fyller år? (valfritt)' }), name,
      h('label', { class: 'f', for: 'ag', text: 'Hur gammal blir du? (valfritt)' }), age,
      h('p', { class: 'muted', text: '✨ Skriver du namn och/eller ålder låser du upp extra saker: personliga hälsningar, en figur som är lika lång som du och en bonus-obby!' }),
      h('div', { class: 'row', style: 'margin-top:.8rem' }, h('button', { class: 'btn green', id: 'startBtn', text: 'Starta ▶', onclick: start }),
        h('button', { class: 'btn link', text: 'Briefing för Pappa (valfritt)', onclick: function () { K.go('briefing'); } }),
        h('button', { class: 'btn link', text: 'Rensa sparat', onclick: function () { K.reset(); location.reload(); } })),
      h('p', { class: 'muted', text: 'Allt sparas bara i den här webbläsaren. Inga konton, ingen spårning.' })));
  };

  /* ---------- Briefing för Pappa ---------- */
  K.screens.briefing = function (main) {
    var ta = h('textarea', { class: 'code', id: 'extbox', spellcheck: 'false', placeholder: 'Klistra in tilläggets JSON här…', 'aria-label': 'Klistra in tillägg' });
    var out = h('div', { role: 'status' }), cur = h('div');
    function status() {
      cur.textContent = '';
      if (K.state.ext) cur.appendChild(h('div', { class: 'okmsg', text: 'Aktivt tillägg: “' + K.state.ext.titel + '” – ' + Ext.summary(K.state.ext) + '.' }));
      else cur.appendChild(h('div', { class: 'muted', text: 'Inget tillägg aktivt.' }));
    }
    function addExt() {
      var r = Ext.validate(ta.value); out.textContent = '';
      if (!r.ok) {
        out.appendChild(h('div', { class: 'err' }, h('b', { text: 'Det gick inte att lägga till tillägget. ' }), r.fel.length > 1 || /«/.test(r.fel[0]) ? h('ul', {}, r.fel.map(function (f) { return h('li', { text: f }); })) : h('span', { text: r.fel[0] }), h('div', { class: 'muted', text: 'Inget har ändrats. Rätta och försök igen – eller be Claude rätta felet.' })));
        return;
      }
      K.state.ext = r.value; K.save(); status();
      out.appendChild(h('div', { class: 'okmsg', text: 'Klart! Tillägget är aktivt: ' + Ext.summary(r.value) + '. Det dyker upp i Pappas block, mellanmålen, hindren och finalen.' }));
    }
    function copyBtn(getText) {
      var b = h('button', { class: 'btn small yellow', text: '📋 Kopiera' });
      b.addEventListener('click', function () {
        var t = getText();
        function fallback() { var tmp = h('textarea', { style: 'position:fixed;left:-999px' }); tmp.value = t; document.body.appendChild(tmp); tmp.select(); try { document.execCommand('copy'); b.textContent = '✅ Kopierat'; } catch (e) { b.textContent = 'Markera och kopiera själv'; } tmp.remove(); }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { b.textContent = '✅ Kopierat'; }, fallback); else fallback();
        setTimeout(function () { b.textContent = '📋 Kopiera'; }, 2000);
      });
      return b;
    }
    var prompts = [1, 2, 3].map(function (n) {
      var t = Ext.promptFor(n);
      return h('details', {}, h('summary', { text: Ext.LEVELS[n].namn }), h('p', { class: 'muted', text: Ext.LEVELS[n].mal }), copyBtn(function () { return t; }), h('pre', { class: 'src', text: t }));
    });
    main.appendChild(h('div', { class: 'card' }, h('h2', { text: '🛠️ Briefing för Pappa (valfritt)' }),
      h('p', { text: 'Det här är en liten uppgift bara för Pappa. Kortet är ett webbspel i fyra delar. Du kan lägga till egna idéer som dyker upp i spelet – utan att kunna programmera.' }),
      h('ul', {}, [
        h('li', { text: 'Mamma: skogspromenad med tre utmaningar (stigen, halkan, mellanmålen).' }),
        h('li', { text: 'Pappa: du sitter i en kaffe–dator-slinga som barnet bygger ut med block.' }),
        h('li', { text: 'Farfar och Farmor: beskriver med egna ord vad de ska göra och får ett litet spel var.' }),
        h('li', { text: 'Farbror: finns med i skogen och som hjälp-panel som visar koden som Block, Lua och Luau.' })]),
      h('h3', { text: '1. Skaffa ett tillägg' }),
      h('p', { text: 'Välj en nivå, kopiera prompten och klistra in den i Claude (eller en annan chattbot). Svara på frågorna med dina egna idéer. Claude svarar med ett JSON-block som du kopierar hit.' }),
      prompts,
      h('h3', { text: '2. Klistra in svaret här' }), ta,
      h('div', { class: 'row', style: 'margin-top:.5rem' }, h('button', { class: 'btn green', text: 'Lägg till tillägget', onclick: addExt }),
        h('button', { class: 'btn grey small', text: 'Visa ett exempel', onclick: function () { ta.value = JSON.stringify(Ext.EXAMPLE, null, 2); } }),
        h('button', { class: 'btn grey small', text: 'Ta bort tillägget', onclick: function () { K.state.ext = null; K.save(); out.textContent = ''; status(); } })),
      out, cur,
      h('details', {}, h('summary', { text: 'Så ser formatet ut (för den som vill veta)' }), h('p', { class: 'muted', text: 'Bara data godkänns – ingen kod körs. Allt som inte följer formatet avvisas med ett förklarande meddelande.' }), h('pre', { class: 'src', text: Ext.SCHEMA_DOC })),
      h('div', { class: 'row', style: 'margin-top:1rem' }, h('button', { class: 'btn', text: '◀ Tillbaka', onclick: function () { K.go(K.state.name || K.state.age || K.current === 'hub' ? 'hub' : 'intro'); } }))));
    status();
  };

  /* ---------- Karta ---------- */
  K.screens.hub = function (main) {
    var s = K.state;
    var hero = h('div', { class: 'row' }, K.portrait('barn', 70, 100), h('div', {}, h('h2', { text: s.name ? 'Hej ' + s.name + '!' : 'Välj en bana' }), h('div', { class: 'muted', text: s.age ? 'Din figur är anpassad efter din ålder (' + s.age + ' år).' : 'Samla alla fyra stjärnorna – i valfri ordning.' })));
    var defs = [['mamma', 'Mamma', '🌲 Skogspromenaden', 'Stigen, halkan och mellanmål'], ['pappa', 'Pappa', '☕ Pappa i slingan', 'Bygg ut hans rutiner'], ['farfar', 'Farfar', '🎼 Farfar skapar musik', 'Bygg en rytm tillsammans'], ['farmor', 'Farmor', '✂️ Farmor pysslar hemma', 'Pyssla i rätt ordning']];
    var cards = defs.map(function (d) {
      var done = s.stars[d[0]];
      return h('button', { class: 'stage-card' + (done ? ' done' : ''), type: 'button', onclick: function () { K.go(d[0]); } }, K.portrait(d[0], 90, 110), h('b', { text: d[2] }), h('span', { class: 'muted', text: d[3] }), h('div', { text: done ? '⭐ Klar' : '☆' }));
    });
    var all = K.allStars(), bonusOk = !!(s.name || s.age || s.finale);
    main.appendChild(h('div', { class: 'card' }, hero, h('div', { class: 'muted', style: 'margin-top:.4rem', text: 'Ungefär 10–15 minuter. Farbror hjälper dig i panelen.' })));
    main.appendChild(h('div', { class: 'hub' }, cards));
    main.appendChild(h('div', { class: 'card', style: 'margin-top:1rem' }, h('div', { class: 'row' },
      h('button', { class: 'btn ' + (all ? 'green' : 'grey'), disabled: !all, text: all ? '🎉 Gå till finalen!' : '🔒 Finalen (samla alla 4 stjärnor)', onclick: function () { K.go('finale'); } }),
      h('button', { class: 'btn ' + (bonusOk ? 'purple' : 'grey'), disabled: !bonusOk, text: bonusOk ? '🌟 Bonus-obbyn' : '🔒 Bonus-obby (skriv namn eller ålder på första sidan)', onclick: function () { K.go('bonus'); } }),
      h('button', { class: 'btn link', text: 'Briefing för Pappa', onclick: function () { K.go('briefing'); } }),
      h('button', { class: 'btn link', text: 'Ändra namn/ålder', onclick: function () { K.go('intro'); } }))));
    if (K.state.ext) main.appendChild(h('p', { class: 'okmsg', text: '🧩 Pappas tillägg är aktivt: ' + Ext.summary(K.state.ext) + '.' }));
  };

  /* ---------- Final ---------- */
  K.screens.finale = function (main) {
    var s = K.state; s.finale = true; K.save();
    var cv = K.canvas(640, 360), cf = K.confetti(cv), ctx = cv.getContext('2d'), who = ['pappa', 'mamma', 'barn', 'farfar', 'farmor', 'farbror'];
    var t0 = 0;
    K.loop(function (dt, t) {
      var g = ctx.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, '#8fd3ff'); g.addColorStop(1, '#fff3c4'); ctx.fillStyle = g; ctx.fillRect(0, 0, 640, 360);
      ctx.fillStyle = '#58b447'; ctx.fillRect(0, 280, 640, 80);
      who.forEach(function (w, i) { Chars.draw(ctx, w, 70 + i * 100, 330, { pose: 'cheer', t: t + i * .6, age: s.age, scale: 1.3 }); });
      ctx.font = 'bold 34px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#1b1f3a'; ctx.fillText(greet(), 320, 60);
      ctx.font = 'bold 20px system-ui'; ctx.fillText(s.age ? '🎈 ' + s.age + ' år idag! 🎈' : '🎈🎈🎈', 320, 92);
      cf(dt);
    });
    var rep = K.ext().repliker; var lines = rep.map(function (r) { return h('p', { class: 'chip', text: '💬 ' + r.vem + ': ' + r.text }); });
    var balloons = s.age ? '🎈'.repeat(Math.min(s.age, 30)) + (s.age > 30 ? ' …' : '') : '';
    main.appendChild(h('div', { class: 'card' }, h('h2', { text: '🎉 ' + greet() }), cv,
      h('p', { text: 'Du har samlat alla fyra stjärnor ⭐⭐⭐⭐. Tack för att du hjälpte hela familjen – och grattis på ' + ageText() + '!' }),
      balloons ? h('p', { class: 'big', 'aria-label': s.age + ' ballonger', text: balloons }) : null,
      h('h3', { text: 'Det här har du lärt dig' }),
      h('div', {}, ['🟡 Händelser (när något trycks)', '🔁 Slingor (för alltid, upprepa)', '❓ Villkor (om … då)', '📦 Variabler (energi, kaffe, fångst)', '➡️ Sekvenser (i rätt ordning)'].map(function (t) { return h('span', { class: 'chip', text: t }); })),
      h('p', { text: 'Samma idéer finns i Scratch och i Lua/Luau – språket som Roblox använder.' }),
      lines,
      h('div', { class: 'row', style: 'margin-top:.8rem' }, h('button', { class: 'btn purple', text: '🌟 Spela bonus-obbyn', onclick: function () { K.go('bonus'); } }), h('button', { class: 'btn', text: '🗺️ Tillbaka till kartan', onclick: function () { K.go('hub'); } }))));
    Farbror.set({ title: 'Grattis!', greeting: 'Wow, du klarade allt! Jag är stolt över dig. Kolla in koden bakom allt – du kan bygga egna spel i Scratch eller Roblox Studio nu!', hints: [], code: K.mammaCode.c3 });
  };

  /* ---------- Bonus-obby ---------- */
  K.screens.bonus = function (main) {
    var ext = K.ext(), course = K.buildCourse('bonus', (K.state.age || 11) * 7 + 3);
    var title = ext.bonusbana ? ext.bonusbana.namn : 'Bonus-obbyn' + (K.state.age ? ' – ' + K.state.age + ' hinder' : '');
    var cv = K.canvas(W, H), bar = h('div', { class: 'bar' }, h('i')), hearts = h('span', { text: 'Balans: ❤️❤️❤️' }), stars = h('span', { class: 'chip', text: '⭐ 0' }), msg = h('div', { class: 'muted', style: 'min-height:1.4em' });
    var J = h('button', { class: 'btn', text: '🦘 Hoppa' }), res = h('div'), tries = 0;
    var startBtn = h('button', { class: 'btn green', text: 'Starta ▶' });
    Farbror.set({ title: 'Bonus-obby', greeting: 'Det här är din egen bana! Hoppa över allt.', hints: ['Mellanslag eller tryck på skärmen för att hoppa.', 'Stjärnorna tar du genom att vara i luften när du passerar.', 'Luckor i marken: hoppa över dem!'], code: K.mammaCode.c2 });
    main.appendChild(h('div', { class: 'card' }, h('h2', { text: '🌟 ' + title }), h('p', { text: 'Här springer ' + (K.state.name || 'du') + ' själv! Hoppa över hindren och samla stjärnor.' }), cv,
      h('div', { class: 'hud' }, hearts, stars, bar), msg, h('div', { class: 'pad' }, J), res, h('div', { class: 'row center' }, startBtn, h('button', { class: 'btn link', text: 'Tillbaka', onclick: function () { K.go(K.state.finale ? 'finale' : 'hub'); } }))));
    var pv = K.runGame(cv, { course: course, auto: true, hero: 'barn', onTick: function () { }, onEnd: function () { } }); setTimeout(pv.stop, 50);
    startBtn.addEventListener('click', function () {
      startBtn.remove(); res.textContent = ''; K.clearCleanups();
      K.runGame(cv, { course: course, hero: 'barn', btnJ: J, easy: tries >= 2, onTick: function (t) { hearts.textContent = 'Balans: ' + '❤️'.repeat(Math.max(0, t.bal)) + '🖤'.repeat(Math.max(0, 3 - t.bal)); stars.textContent = '⭐ ' + t.stars; bar.firstChild.style.width = Math.round(t.prog * 100) + '%'; msg.textContent = t.msg; },
        onEnd: function (r) {
          if (r.ok) { K.state.bonusDone = true; K.save(); res.appendChild(h('div', { class: 'okmsg', text: 'Mål! ' + (K.state.name ? 'Bra, ' + K.state.name + '! ' : '') + 'Du samlade ' + r.stars + ' stjärnor. 🎉' })); }
          else { tries++; res.appendChild(h('div', { class: 'err', text: 'Hoppsan, balansen tog slut. Försök igen!' })); }
          res.appendChild(h('div', { class: 'row center' }, h('button', { class: 'btn orange', text: 'Spela igen ▶', onclick: function () { K.go('bonus'); } })));
        } });
    });
  };

  /* ---------- Start ---------- */
  function boot() {
    mainEl = document.getElementById('main');
    K.load(); K.renderStars();
    document.getElementById('homeBtn').addEventListener('click', function () { K.go(K.state.name || K.state.age || K.current !== 'intro' ? 'hub' : 'intro'); });
    K.go('intro');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
