/* Blockiga figurer ritade på canvas (egen enkel stil, inga Roblox-tillgångar). */
(function (root) {
  'use strict';
  var LOOKS = {
    pappa:   { h: 1.00, skin: '#f0c7a0', hair: '#6b4423', style: 'short', shirt: '#3b6fd4', pants: '#2e3a59', beard: null, glasses: false },
    farbror: { h: 0.92, skin: '#f0c7a0', hair: '#5d3b1f', style: 'short', shirt: '#3f9d4b', pants: '#4a4a52', beard: null, glasses: false },
    farfar:  { h: 0.96, skin: '#efc9ac', hair: '#b9b9bd', style: 'thin',  shirt: '#b5473a', pants: '#3d4a3a', beard: '#c9c9cc', glasses: false },
    farmor:  { h: 0.90, skin: '#f1cdb2', hair: '#d4d4d8', style: 'bun',   shirt: '#8a5fc0', pants: '#4b3b5c', beard: null, glasses: true },
    mamma:   { h: 0.94, skin: '#c78f63', hair: '#26150b', style: 'long',  shirt: '#1f9d8f', pants: '#35405a', beard: null, glasses: false },
    barn:    { h: 0.76, skin: '#f0c7a0', hair: '#6b4423', style: 'short', shirt: '#f2a31b', pants: '#3a4fa0', beard: null, glasses: false }
  };
  var NAMES = { pappa: 'Pappa', farbror: 'Farbror', farfar: 'Farfar', farmor: 'Farmor', mamma: 'Mamma', barn: 'Födelsedagsbarnet' };

  function kidHeight(age) {
    var a = parseInt(age, 10);
    if (!isFinite(a)) return 0.76;
    return Math.max(0.5, Math.min(1.0, 0.426 + 0.029 * a));
  }

  function rect(ctx, x, y, w, h, fill, line) {
    ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
    if (line !== false) { ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 1.6; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); }
  }

  /* draw(ctx, who, x, y, opts): (x,y) = mitt under fötterna.
     opts: scale, view ('front'|'back'), t (sek), walking, pose, age (för barn), flip */
  function draw(ctx, who, x, y, o) {
    o = o || {};
    var L = LOOKS[who] || LOOKS.pappa;
    var h = (who === 'barn' && o.age != null) ? kidHeight(o.age) : L.h;
    var sc = (o.scale || 1) * h;
    var t = o.t || 0, pose = o.pose || '', back = o.view === 'back';
    var sw = o.walking ? Math.sin(t * 9) : 0;
    var bob = o.walking ? Math.abs(Math.sin(t * 9)) * -2.5 : 0;
    var armL = sw * 0.7, armR = -sw * 0.7;
    var tilt = 0, lift = 0;
    if (pose === 'wave') { armR = -2.6 + Math.sin(t * 10) * 0.45; }
    else if (pose === 'jump') { lift = -Math.abs(Math.sin(t * 6)) * 16; armL = -2.4; armR = -2.4; }
    else if (pose === 'dance') { tilt = Math.sin(t * 7) * 0.18; armL = Math.sin(t * 7) * 1.4 - 1.6; armR = -Math.sin(t * 7) * 1.4 - 1.6; lift = -Math.abs(Math.sin(t * 7)) * 5; }
    else if (pose === 'work') { armL = -1.2 + Math.sin(t * 8) * 0.35; armR = -1.2 - Math.sin(t * 8) * 0.35; }
    else if (pose === 'sleep') { tilt = 0.12; armL = 0.2; armR = 0.2; }
    else if (pose === 'cheer') { armL = -2.7 + Math.sin(t * 9) * 0.3; armR = -2.7 - Math.sin(t * 9) * 0.3; lift = -Math.abs(Math.sin(t * 5)) * 8; }
    else if (pose === 'slip') { tilt = Math.sin(t * 14) * 0.5; armL = -2; armR = -2.2; }
    else if (pose === 'sit') { }
    ctx.save();
    ctx.translate(x, y + lift + bob * 1);
    ctx.scale(sc * (o.flip ? -1 : 1), sc);
    ctx.rotate(tilt);
    var shoes = '#222';
    // ben
    var legOff = o.walking ? sw * 5 : 0;
    if (pose === 'sit') {
      rect(ctx, -14, -26, 13, 12, L.pants); rect(ctx, 1, -26, 13, 12, L.pants);
      rect(ctx, -14, -14, 13, 14, L.pants); rect(ctx, 1, -14, 13, 14, L.pants);
    } else {
      rect(ctx, -14, -32 - Math.max(0, -legOff), 13, 32 + Math.max(0, -legOff) - legOff * 0.0, L.pants);
      rect(ctx, 1, -32 - Math.max(0, legOff), 13, 32 + Math.max(0, legOff), L.pants);
    }
    rect(ctx, -15, -4 - Math.max(0, -legOff), 15, 4, shoes, false);
    rect(ctx, 0, -4 - Math.max(0, legOff), 15, 4, shoes, false);
    // armar (bakom torso när de hänger)
    function arm(side, ang) {
      ctx.save();
      ctx.translate(side * 16, -64);
      ctx.rotate(ang * side);
      rect(ctx, side < 0 ? -9 : 0, 0, 9, 28, L.shirt);
      rect(ctx, side < 0 ? -9 : 0, 24, 9, 6, L.skin);
      ctx.restore();
    }
    arm(-1, armL); arm(1, armR);
    // kropp
    rect(ctx, -16, -66, 32, 36, L.shirt);
    if (!back) { ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(-16, -66, 32, 5); }
    if (who === 'farmor' && !back) { ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-1, -66, 2, 36); }
    if (who === 'mamma' && !back) { ctx.fillStyle = '#ffd24a'; ctx.fillRect(-16, -42, 32, 4); }
    if (who === 'farfar' && !back) { ctx.fillStyle = 'rgba(0,0,0,.18)'; for (var i = -12; i < 16; i += 8) ctx.fillRect(i, -66, 3, 36); }
    // huvud
    var hy = -92;
    rect(ctx, -13, hy, 26, 26, L.skin);
    if (back) {
      rect(ctx, -14, hy - 3, 28, 29, L.hair);
      if (L.style === 'long') rect(ctx, -14, hy + 22, 28, 22, L.hair);
      if (L.style === 'bun') rect(ctx, -6, hy - 9, 12, 8, L.hair);
    } else {
      // hår
      if (L.style === 'long') {
        rect(ctx, -14, hy - 4, 28, 9, L.hair); rect(ctx, -15, hy, 6, 36, L.hair); rect(ctx, 9, hy, 6, 36, L.hair);
      } else if (L.style === 'thin') {
        rect(ctx, -13, hy - 3, 26, 5, L.hair); rect(ctx, -14, hy, 4, 12, L.hair); rect(ctx, 10, hy, 4, 12, L.hair);
      } else if (L.style === 'bun') {
        rect(ctx, -14, hy - 4, 28, 9, L.hair); rect(ctx, -14, hy, 4, 14, L.hair); rect(ctx, 10, hy, 4, 14, L.hair);
        rect(ctx, -6, hy - 10, 12, 8, L.hair);
      } else {
        rect(ctx, -14, hy - 4, 28, 10, L.hair); rect(ctx, -14, hy, 4, 9, L.hair); rect(ctx, 10, hy, 4, 9, L.hair);
      }
      // ögon + mun
      ctx.fillStyle = '#1b1b1b';
      var blink = (Math.floor(t * 2.2) % 9 === 0) && (t % 0.45 < 0.12);
      if (pose === 'sleep' || blink) { ctx.fillRect(-8, hy + 12, 5, 1.6); ctx.fillRect(3, hy + 12, 5, 1.6); }
      else { ctx.fillRect(-8, hy + 10, 4, 4); ctx.fillRect(4, hy + 10, 4, 4); }
      if (L.glasses) {
        ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 1.6;
        ctx.strokeRect(-11, hy + 7, 9, 9); ctx.strokeRect(2, hy + 7, 9, 9);
        ctx.beginPath(); ctx.moveTo(-2, hy + 11); ctx.lineTo(2, hy + 11); ctx.stroke();
      }
      if (L.beard) {
        ctx.fillStyle = L.beard; ctx.fillRect(-13, hy + 16, 26, 10); ctx.fillRect(-13, hy + 12, 4, 6); ctx.fillRect(9, hy + 12, 4, 6);
        ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 1.2; ctx.strokeRect(-12.5, hy + 16.5, 25, 9);
      }
      ctx.fillStyle = '#7a2e2e';
      var open = (pose === 'cheer' || pose === 'dance' || pose === 'sing');
      if (open) ctx.fillRect(-4, hy + 19, 8, 4); else ctx.fillRect(-4, hy + 19, 8, 2);
      if (L.beard) { ctx.fillStyle = '#7a2e2e'; ctx.fillRect(-3, hy + 19, 6, open ? 4 : 2); }
    }
    ctx.restore();
    return { top: y - 100 * sc, h: 100 * sc };
  }

  root.Chars = { draw: draw, LOOKS: LOOKS, NAMES: NAMES, kidHeight: kidHeight };
})(window);
