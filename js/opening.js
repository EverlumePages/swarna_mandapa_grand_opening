/* ==========================================================================
   OPENING — preloader → idle (float, tilt, breathing bow) → untie ribbon →
   light through the seam → gatefold doors swing open → card reveal.
   window.Opening.replay() resets and plays the cover again.
   ========================================================================== */
(function () {
  "use strict";
  var A = window.APP;
  var body = document.body;
  var cover = document.getElementById("cover");
  var stage = document.getElementById("stage");
  var gate = document.getElementById("gate");
  var bow = document.getElementById("bow");
  var card = document.getElementById("card");
  var loader = document.getElementById("loader");
  var hasGsap = !!window.gsap;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var Sound = window.Sound || { unlock: function () {}, untie: function () {}, open: function () {}, startMusic: function () {} };
  var Dust = window.Dust || { burst: function () {}, fountains: function () {} };

  var opened = false, busy = false, tl = null, idle = [], tiltOn = false, rx = null, ry = null;

  try { history.scrollRestoration = "manual"; } catch (e) {}
  jumpTop();

  function jumpTop() {
    var html = document.documentElement, prevSB = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    html.style.scrollBehavior = prevSB;
  }

  if (hasGsap) {
    gsap.set(card, { autoAlpha: 0 });
    // keep the cover pieces hidden until the entrance animation runs (avoids a flash as the loader fades)
    if (!reduce && !(A && A.skip)) gsap.set([gate, "#coverTop", ".cover__rays"], { opacity: 0 });
  }

  /* ---------------- preload images + fonts ---------------- */
  function preload() {
    var waits = ["images/img1.jpg", "images/img2.jpg"].map(function (src) {
      return new Promise(function (res) { var i = new Image(); i.onload = i.onerror = res; i.src = src; });
    });
    if (document.fonts && document.fonts.load) {
      ['800 32px "Abhaya Libre"', '600 18px "Abhaya Libre"', '400 32px "Pinyon Script"', '600 16px "Cinzel"', 'italic 400 18px "Cormorant Garamond"']
        .forEach(function (f) { waits.push(document.fonts.load(f, "ආයුබෝවන් Aa").catch(function () {})); });
    }
    var timeout = new Promise(function (res) { setTimeout(res, 3500); });
    return Promise.race([Promise.all(waits), timeout]);
  }

  function hideLoader() {
    loader.classList.add("is-done");
    setTimeout(function () { if (loader.parentNode) loader.parentNode.removeChild(loader); }, 1000);
  }

  /* ---------------- idle: float, breathing bow, 3D tilt ---------------- */
  function onMove(e) {
    rx((e.clientY / window.innerHeight - .5) * -10);
    ry((e.clientX / window.innerWidth - .5) * 14);
  }
  function onOrient(e) {
    if (e.gamma == null || e.beta == null) return;
    var x = Math.max(-1, Math.min(1, e.gamma / 30));
    var y = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
    rx(y * -7); ry(x * 9);
  }
  function enableTilt() {
    if (tiltOn) return;
    tiltOn = true;
    rx = gsap.quickTo(gate, "rotationX", { duration: .9, ease: "power3.out" });
    ry = gsap.quickTo(gate, "rotationY", { duration: .9, ease: "power3.out" });
    if (window.matchMedia("(pointer: fine)").matches) window.addEventListener("pointermove", onMove);
    else window.addEventListener("deviceorientation", onOrient);
  }
  function disableTilt() {
    tiltOn = false;
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("deviceorientation", onOrient);
  }
  function startIdle() {
    if (!hasGsap || reduce) return;
    idle.push(gsap.to(gate, { y: -9, duration: 2.8, ease: "sine.inOut", yoyo: true, repeat: -1 }));
    idle.push(gsap.to("#bowArt", { scale: 1.045, transformOrigin: "50% 46%", duration: 1.3, ease: "sine.inOut", yoyo: true, repeat: -1 }));
    enableTilt();
  }
  function stopIdle() {
    idle.forEach(function (t) { t.kill(); });
    idle = [];
    disableTilt();
  }

  /* ---------------- entrance ---------------- */
  function intro() {
    if (!hasGsap) return;
    if (reduce) { gsap.set([gate, "#coverTop", "#bowArt"], { opacity: 1 }); return; }
    gsap.timeline()
      .fromTo(gate, { opacity: 0, scale: .9, y: 40, rotationX: 16 }, { opacity: 1, scale: 1, y: 0, rotationX: 0, duration: 1.6, ease: "expo.out" })
      .fromTo(".cover__rays", { opacity: 0 }, { opacity: 1, duration: 2 }, 0)
      .fromTo("#bowArt", { scale: .55, opacity: 0, rotation: -14 }, { scale: 1, opacity: 1, rotation: 0, transformOrigin: "50% 46%", duration: 1.1, ease: "back.out(1.8)" }, .45)
      .fromTo("#coverTop", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1, ease: "power3.out" }, .55)
      .add(startIdle);
  }

  /* ---------------- hero card reveal ---------------- */
  function heroReveal() {
    var h = gsap.timeline();
    var items = document.querySelectorAll(
      "#cardContent [data-wipe], #cardContent [data-hero], #cardContent [data-line], #cardContent .hc-title__en"
    );
    var at = 0;
    Array.prototype.forEach.call(items, function (el) {
      if (el.hasAttribute("data-wipe")) {
        // Sinhala is revealed as a whole line (never split — keeps conjuncts intact)
        h.fromTo(el, { clipPath: "inset(-30% 105% -30% -5%)", opacity: .2 },
          { clipPath: "inset(-30% -5% -30% -5%)", opacity: 1, duration: 1.05, ease: "power2.inOut" }, at);
      } else if (el.hasAttribute("data-line")) {
        h.fromTo(el, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: .8, ease: "power3.out" }, at);
      } else if (el.classList.contains("hc-title__en")) {
        h.fromTo(el.querySelectorAll(".ch"), { opacity: 0, y: 8, rotationX: -70 },
          { opacity: 1, y: 0, rotationX: 0, duration: .6, stagger: .035, ease: "back.out(2)" }, at);
      } else {
        h.fromTo(el, { opacity: 0, y: 10, filter: "blur(6px)" },
          { opacity: 1, y: 0, filter: "blur(0px)", duration: .85, ease: "power3.out" }, at);
      }
      at += .16;
    });
    h.fromTo(".card__sheen", { xPercent: 0, opacity: 1 }, { xPercent: 480, opacity: 1, duration: 1.7, ease: "power2.inOut" }, at)
      .set(".card__sheen", { opacity: 0 })
      .fromTo("#scrollCue", { autoAlpha: 0, y: -6 }, { autoAlpha: 1, y: 0, duration: .8 }, at + .3)
      .fromTo("#dock", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .8, ease: "power3.out" }, at + .45);
    return h;
  }

  /* ---------------- open ---------------- */
  function unlock() {
    opened = true;
    body.classList.remove("is-locked");
    body.classList.add("is-opened");
    cover.setAttribute("aria-hidden", "true");
    Sound.startMusic();
    if (A && A.afterOpen) A.afterOpen();
  }

  function centre() {
    var r = gate.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height * .5 };
  }

  function open() {
    if (opened || busy) return;
    busy = true;
    Sound.unlock();
    if (!hasGsap) return fallbackOpen();
    if (reduce) return simpleOpen();

    Sound.untie();
    stopIdle();

    tl = gsap.timeline({ defaults: { ease: "power3.inOut" }, onComplete: function () { busy = false; } });
    tl
      // settle the card, hide the helper texts
      .to(gate, { y: 0, rotationX: 0, rotationY: 0, scale: 1, duration: .45, ease: "power2.out", overwrite: "auto" }, 0)
      .to("#coverTop", { opacity: 0, y: 8, duration: .4, ease: "power2.in" }, 0)
      .set(bow, { pointerEvents: "none" }, .001)
      .set(".bow__halo", { animation: "none" }, .001)
      // anticipation wiggle
      .to("#bowArt", { scale: 1, duration: .3, ease: "power2.out", overwrite: "auto" }, 0)
      .to("#bowArt", { keyframes: { rotation: [0, -8, 7, -5, 3, 0] }, duration: .55, ease: "none" }, 0)
      // the knot slips — loops collapse into it
      .to("#loopL", { scaleX: .12, scaleY: .55, rotation: 28, x: 18, svgOrigin: "120 92", duration: .55, ease: "back.in(1.6)" }, .5)
      .to("#loopR", { scaleX: .12, scaleY: .55, rotation: -28, x: -18, svgOrigin: "120 92", duration: .55, ease: "back.in(1.6)" }, .5)
      .to(["#loopL", "#loopR"], { opacity: 0, duration: .18, ease: "none" }, .92)
      .to("#knot", { scale: 1.28, svgOrigin: "120 92", duration: .16, ease: "power2.out" }, .86)
      .to("#knot", { scale: 0, opacity: 0, svgOrigin: "120 92", duration: .24, ease: "power2.in" }, 1.02)
      // tails slide down and fall away
      .to("#tailL", { x: -46, y: 150, rotation: -38, opacity: 0, svgOrigin: "118 98", duration: 1.05, ease: "power2.in" }, .92)
      .to("#tailR", { x: 46, y: 150, rotation: 38, opacity: 0, svgOrigin: "122 98", duration: 1.05, ease: "power2.in" }, .92)
      .fromTo(".bow__halo", { scale: 1, opacity: 1 }, { scale: 2.4, opacity: 0, duration: .6, ease: "power2.out" }, .9)
      // the ribbon band is pulled away to both sides
      .to(".ribbon__band--l", { xPercent: -120, skewY: -4, scaleY: .7, duration: 1, ease: "power3.in" }, 1)
      .to(".ribbon__band--r", { xPercent: 120, skewY: 4, scaleY: .7, duration: 1, ease: "power3.in" }, 1)
      .to(".ribbon__band", { opacity: 0, duration: .35, ease: "none" }, 1.7)
      // golden light leaks through the seam
      .fromTo(".seam-light", { scaleY: 0, opacity: 0 }, { scaleY: 1, opacity: 1, duration: .55, ease: "power2.out" }, 1.5)
      .set(card, { autoAlpha: 1 }, 1.75)
      .call(Sound.open, null, 1.8)
      // the gatefold doors swing open
      .to(".door--l", { rotationY: -108, duration: 1.8 }, 1.9)
      .to(".door--r", { rotationY: 108, duration: 1.8 }, 1.9)
      .to(".seam-light", { scaleX: 40, opacity: 0, duration: 1, ease: "power2.out" }, 1.95)
      .to([".gate__shadow", ".cover__rays"], { opacity: 0, duration: 1 }, 1.9)
      .fromTo(card, { filter: "brightness(.3)", scale: .97 }, { filter: "brightness(1)", scale: 1, duration: 1.8, ease: "power2.out" }, 1.95)
      .call(function () { var c = centre(); Dust.burst(c.x, c.y, { count: window.innerWidth < 600 ? 140 : 200 }); }, null, 2.15)
      .call(function () { Dust.fountains(); }, null, 2.55)
      .to(".door__face", { opacity: 0, duration: .6, ease: "power1.in" }, 3.05)
      .set(cover, { autoAlpha: 0 }, 3.7)
      .call(unlock, null, 3.7)
      .add(heroReveal(), 2.5);
  }

  function simpleOpen() {
    tl = gsap.timeline({ onComplete: function () { busy = false; } });
    tl.set(card, { autoAlpha: 1 }, 0)
      .to(cover, { autoAlpha: 0, duration: .6 }, 0)
      .fromTo(["#dock", "#scrollCue"], { autoAlpha: 0 }, { autoAlpha: 1, duration: .6 }, .3)
      .call(unlock, null, .6);
  }

  function fallbackOpen() {
    cover.classList.add("is-open");
    setTimeout(function () {
      cover.classList.add("is-gone");
      ["dock", "scrollCue"].forEach(function (id) {
        var el = document.getElementById(id);
        el.style.opacity = "1"; el.style.visibility = "visible";
      });
      unlock();
      busy = false;
    }, 1700);
  }

  function skipToContent() {
    cover.style.display = "none";
    if (hasGsap) {
      gsap.set(card, { autoAlpha: 1 });
      gsap.set(["#dock", "#scrollCue"], { autoAlpha: 1 });
    } else {
      ["dock", "scrollCue"].forEach(function (id) {
        var el = document.getElementById(id);
        el.style.opacity = "1"; el.style.visibility = "visible";
      });
    }
    unlock();
  }

  /* ---------------- replay ---------------- */
  function replay() {
    if (busy) return;
    jumpTop();
    body.classList.add("is-locked");
    body.classList.remove("is-opened");
    cover.removeAttribute("aria-hidden");
    cover.style.display = "";
    cover.classList.remove("is-open", "is-gone");
    opened = false;

    if (hasGsap) {
      if (tl) { tl.progress(0, true).kill(); tl = null; }
      gsap.set(cover, { autoAlpha: 1 });
      gsap.set(card, { autoAlpha: 0 });
      gsap.set(["#dock", "#scrollCue"], { autoAlpha: 0 });
      gsap.set(bow, { pointerEvents: "auto" });
      intro();
    } else {
      ["dock", "scrollCue"].forEach(function (id) {
        var el = document.getElementById(id);
        el.style.opacity = ""; el.style.visibility = "";
      });
    }
  }

  /* ---------------- wire up ---------------- */
  bow.addEventListener("click", open);
  stage.addEventListener("click", function (e) { if (e.target !== bow && !bow.contains(e.target)) open(); });

  preload().then(function () {
    hideLoader();
    if (A && A.skip) return skipToContent();
    setTimeout(intro, 200);
  });

  window.Opening = { open: open, replay: replay, timeline: function () { return tl; } };
})();
