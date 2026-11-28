/* ==========================================================================
   GOLD DUST — ambient floating motes + celebration bursts (sparks, glints, foil)
   window.Dust.burst(x, y, {count, power})   window.Dust.fountains()
   ========================================================================== */
(function () {
  "use strict";
  var noop = function () {};
  var canvas = document.getElementById("dust");
  if (!canvas || !canvas.getContext) { window.Dust = { burst: noop, fountains: noop }; return; }

  var ctx = canvas.getContext("2d");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, DPR = 1, parts = [], last = 0, time = 0, raf = 0;
  var MAX = 520;
  var COLORS = ["#fff1b8", "#f5d77a", "#e7c56c", "#d9b45a", "#b8892f", "#ffe9a8"];

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function mote(initial) {
    return {
      t: "mote", x: rnd(0, W), y: initial ? rnd(0, H) : H + 8,
      vx: rnd(-7, 7), vy: rnd(-10, -28), r: rnd(.5, 1.8),
      life: initial ? rnd(0, 8) : 0, max: rnd(9, 18),
      tw: rnd(0, 6.28), tws: rnd(1.2, 3.2), c: pick(COLORS), a: rnd(.25, .7)
    };
  }
  function ambientTarget() { return reduce ? 12 : (W < 600 ? 32 : 58); }

  function burst(x, y, opts) {
    if (reduce) return;
    opts = opts || {};
    var n = opts.count || 150, power = opts.power || 1;
    for (var i = 0; i < n && parts.length < MAX; i++) {
      var ang = rnd(0, Math.PI * 2), k = Math.random();
      if (k < .45) {                       // spark
        var sp = rnd(120, 560) * power;
        parts.push({ t: "spark", x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 60, r: rnd(.9, 2.4), life: 0, max: rnd(1, 2.2), c: pick(COLORS), g: 220, drag: 1.7 });
      } else if (k < .58) {                // glint (4-point star)
        var sg = rnd(60, 300) * power;
        parts.push({ t: "glint", x: x, y: y, vx: Math.cos(ang) * sg, vy: Math.sin(ang) * sg, r: rnd(5, 11), life: 0, max: rnd(.7, 1.4), rot: rnd(0, 3), c: "#fff7d6", g: 40, drag: 2.2 });
      } else {                             // gold foil confetti
        var sf = rnd(160, 520) * power;
        parts.push({ t: "foil", x: x, y: y, vx: Math.cos(ang) * sf, vy: Math.sin(ang) * sf - 160, w: rnd(4, 8), h: rnd(7, 14), rot: rnd(0, 6.28), vr: rnd(-6, 6), ph: rnd(0, 6.28), vp: rnd(6, 13), life: 0, max: rnd(2.6, 4.2), c: pick(COLORS), g: 360, drag: 1.4 });
      }
    }
  }

  // two celebratory fountains of foil from the lower corners
  function fountains() {
    if (reduce) return;
    [[0, 1], [W, -1]].forEach(function (side) {
      for (var i = 0; i < 60 && parts.length < MAX; i++) {
        var ang = (-Math.PI / 2) + side[1] * rnd(.25, .75);
        var sp = rnd(520, 900);
        parts.push({ t: "foil", x: side[0], y: H + 10, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, w: rnd(4, 8), h: rnd(7, 14), rot: rnd(0, 6.28), vr: rnd(-7, 7), ph: rnd(0, 6.28), vp: rnd(6, 13), life: 0, max: rnd(3, 4.6), c: pick(COLORS), g: 420, drag: 1.1 });
      }
    });
  }

  function drawStar(x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath();
    for (var i = 0; i < 8; i++) {
      var rr = i % 2 === 0 ? r : r * .18, a = i * Math.PI / 4;
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min((now - last) / 1000 || 0, 0.05);
    last = now; time += dt;

    // keep ambient population
    var motes = 0;
    for (var m = 0; m < parts.length; m++) if (parts[m].t === "mote") motes++;
    while (motes < ambientTarget()) { parts.push(mote(false)); motes++; }

    ctx.clearRect(0, 0, W, H);

    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.life += dt;
      if (p.life >= p.max || p.y > H + 60 || p.x < -60 || p.x > W + 60 || p.y < -80) {
        parts.splice(i, 1); continue;
      }
      var lt = p.life / p.max;

      if (p.t === "mote") {
        p.x += p.vx * dt; p.y += p.vy * dt;
        var a = p.a * Math.sin(Math.PI * lt) * (.6 + .4 * Math.sin(p.tw + time * p.tws));
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = a * .22; ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.2, 0, 6.283); ctx.fill();
        ctx.globalAlpha = a;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        continue;
      }

      var drag = Math.exp(-p.drag * dt);
      p.vx *= drag; p.vy = p.vy * drag + p.g * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      var fade = lt < .75 ? 1 : 1 - (lt - .75) / .25;

      if (p.t === "spark") {
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = p.c;
        ctx.globalAlpha = fade * .3;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3, 0, 6.283); ctx.fill();
        ctx.globalAlpha = fade;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      } else if (p.t === "glint") {
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = p.c;
        ctx.globalAlpha = Math.sin(Math.PI * lt);
        p.rot += dt * 2;
        drawStar(p.x, p.y, p.r * (1 - lt * .4), p.rot);
      } else {
        p.rot += p.vr * dt; p.ph += p.vp * dt;
        var flip = Math.cos(p.ph);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = fade * (.55 + .45 * Math.abs(flip));
        ctx.fillStyle = Math.abs(flip) > .7 ? "#fff1b8" : p.c;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, flip || .05);
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  }

  function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

  resize();
  for (var i = 0; i < ambientTarget(); i++) parts.push(mote(true));
  start();

  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });

  window.Dust = { burst: burst, fountains: fountains };
})();
