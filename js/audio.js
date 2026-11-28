/* ==========================================================================
   SOUND — everything synthesised with Web Audio (no audio files needed):
   ribbon swoosh, Magul Bera-style drum hits, temple-bell chimes, sparkle shimmer.
   Optional looping background music if INVITE.music is set.
   ========================================================================== */
(function () {
  "use strict";
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, master = null, wet = null, noiseBuf = null;
  var enabled = true;
  var bgm = null;
  var src = (window.INVITE && window.INVITE.music) || "";

  function ensure() {
    if (!AC) return null;
    if (!ctx) {
      try { ctx = new AC(); } catch (e) { return null; }
      var comp = ctx.createDynamicsCompressor();
      comp.connect(ctx.destination);
      master = ctx.createGain();
      master.gain.value = enabled ? .6 : 0;
      master.connect(comp);

      // small hall reverb from a generated impulse
      var len = ctx.sampleRate * 2.6, imp = ctx.createBuffer(2, len, ctx.sampleRate);
      for (var c = 0; c < 2; c++) {
        var d = imp.getChannelData(c);
        for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
      }
      var conv = ctx.createConvolver(); conv.buffer = imp;
      wet = ctx.createGain(); wet.gain.value = .32;
      wet.connect(conv); conv.connect(master);

      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
      var nd = noiseBuf.getChannelData(0);
      for (var j = 0; j < nd.length; j++) nd[j] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function out(node) { node.connect(master); node.connect(wet); }

  function bell(freq, t, dur, vol) {
    var ratios = [1, 2.01, 2.76, 4.07, 5.43], gains = [1, .5, .32, .16, .08];
    ratios.forEach(function (r, i) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = freq * r;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol * gains[i], t + .006);
      g.gain.exponentialRampToValueAtTime(.0001, t + dur / (1 + i * .55));
      o.connect(g); out(g);
      o.start(t); o.stop(t + dur + .1);
    });
  }

  function swoosh(t, dur, from, to, vol) {
    var n = ctx.createBufferSource(); n.buffer = noiseBuf;
    var f = ctx.createBiquadFilter(); f.type = "bandpass"; f.Q.value = .9;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + dur);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + dur * .35);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    n.connect(f); f.connect(g); out(g);
    n.start(t); n.stop(t + dur + .05);
  }

  function drum(t, f0, f1, vol) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + .32);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + .008);
    g.gain.exponentialRampToValueAtTime(.0001, t + .75);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + .8);
    // skin slap
    var n = ctx.createBufferSource(); n.buffer = noiseBuf;
    var lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1400;
    var ng = ctx.createGain();
    ng.gain.setValueAtTime(vol * .35, t);
    ng.gain.exponentialRampToValueAtTime(.0001, t + .09);
    n.connect(lp); lp.connect(ng); ng.connect(master);
    n.start(t); n.stop(t + .12);
  }

  function shimmer(t, dur) {
    for (var i = 0; i < 16; i++) {
      bell(1800 + Math.random() * 2600, t + Math.random() * dur, .9, .022);
    }
  }

  var API = {
    unlock: function () { ensure(); },

    untie: function () {
      if (!ensure() || !enabled) return;
      var t = ctx.currentTime + .02;
      bell(1174.66, t, 1.4, .05);
      swoosh(t + .35, 1.1, 700, 3400, .16);
      swoosh(t + .5, 1.0, 900, 4200, .1);
    },

    open: function () {
      if (!ensure() || !enabled) return;
      var t = ctx.currentTime + .02;
      // Magul Bera feel: dhum · dhum · ta
      drum(t, 140, 52, .9);
      drum(t + .24, 140, 52, .75);
      drum(t + .48, 240, 120, .45);
      // rising temple-bell arpeggio (D major pentatonic)
      [587.33, 739.99, 880, 1174.66, 1479.98, 1760].forEach(function (f, i) {
        bell(f, t + .55 + i * .11, 2.6, .085);
      });
      shimmer(t + .9, 1.6);
    },

    success: function () {
      if (!ensure() || !enabled) return;
      var t = ctx.currentTime + .02;
      [880, 1174.66, 1760].forEach(function (f, i) { bell(f, t + i * .1, 1.8, .07); });
    },

    startMusic: function () {
      if (!src || !enabled) return;
      if (!bgm) {
        bgm = new Audio(src);
        bgm.loop = true; bgm.volume = 0; bgm.preload = "auto";
        bgm.addEventListener("error", function () { bgm = null; src = ""; });
      }
      var p = bgm.play();
      if (p && p.catch) p.catch(function () {});
      var v = 0, target = .38;
      var iv = setInterval(function () {
        if (!bgm) return clearInterval(iv);
        v = Math.min(target, v + .02); bgm.volume = v;
        if (v >= target) clearInterval(iv);
      }, 80);
    },

    setEnabled: function (on) {
      enabled = !!on;
      if (ctx && master) master.gain.setTargetAtTime(enabled ? .6 : 0, ctx.currentTime, .05);
      if (bgm) { if (enabled) { bgm.play().catch(function () {}); } else { bgm.pause(); } }
      else if (enabled && document.body.classList.contains("is-opened")) { API.startMusic(); }
    },
    isEnabled: function () { return enabled; },
    hasMusic: function () { return !!src; }
  };

  window.Sound = API;
})();
