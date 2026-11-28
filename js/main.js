/* ==========================================================================
   FEATURES — countdown, calendar (Google + .ics), RSVP (WhatsApp / email),
   share, copy address, scroll reveals, stat count-ups, dock, toast.
   ========================================================================== */
(function () {
  "use strict";
  var D = window.INVITE, A = window.APP;
  var hasGsap = !!window.gsap;
  var hasST = hasGsap && !!window.ScrollTrigger;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (hasST) gsap.registerPlugin(ScrollTrigger);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function enc(s) { return encodeURIComponent(s); }
  function biHTML(siTxt, enTxt) {
    return (siTxt ? '<span class="si" lang="si">' + A.esc(siTxt) + "</span>" : "") + '<span class="en">' + A.esc(enTxt) + "</span>";
  }

  /* ---------------- toast ---------------- */
  var toastEl = $("#toast"), toastTimer;
  function toast(siTxt, enTxt) {
    toastEl.innerHTML = biHTML(siTxt, enTxt);
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-show"); }, 2600);
  }
  A.toast = toast;

  /* ---------------- storage (per-viewer convenience only) ---------------- */
  function load(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
  function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }
  function drop(key) { try { localStorage.removeItem(key); } catch (e) {} }

  /* ---------------- clipboard ---------------- */
  function copyText(txt) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = txt; ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      return ok;
    }
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(txt).then(function () { return true; }, function () { return fallback(); });
    }
    return Promise.resolve(fallback());
  }

  /* ---------------- countdown ---------------- */
  var startMs = new Date(D.event.start).getTime();
  var endMs = new Date(D.event.end).getTime();
  var nums = {}; $$(".count__num").forEach(function (el) { nums[el.getAttribute("data-unit")] = el; });
  var prev = {}, cdTimer;
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function tick() {
    var now = Date.now(), diff = startMs - now;
    if (diff <= 0) {
      $("#count").hidden = true;
      var done = $("#countDone");
      if (now > endMs) done.innerHTML = '<span class="si gold" lang="si">ඔබගේ පැමිණීමට ස්තූතියි</span><span class="en">Thank you for celebrating with us</span>';
      done.hidden = false;
      clearInterval(cdTimer);
      return;
    }
    var s = Math.floor(diff / 1000);
    var v = { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
    Object.keys(v).forEach(function (k) {
      var txt = pad(v[k]);
      if (prev[k] === txt || !nums[k]) return;
      nums[k].textContent = txt;
      if (prev[k] !== undefined && hasGsap && !reduce && document.body.classList.contains("is-opened")) {
        gsap.fromTo(nums[k], { rotationX: -75, opacity: 0, y: -6 }, { rotationX: 0, opacity: 1, y: 0, duration: .55, ease: "back.out(2)" });
      }
      prev[k] = txt;
    });
  }
  tick();
  cdTimer = setInterval(tick, 1000);

  /* ---------------- calendar ---------------- */
  function utcStamp(ms) { return new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); }
  var pageUrl = location.href.split("#")[0];
  var calTitle = "Grand Opening · " + D.hotel.name.en + " " + D.hotel.suffix.en;
  var calLoc = D.venue.name.en + ", " + D.venue.address.en;
  var calDetails =
    D.hero.title.si + " — " + D.hotel.name.si + "\n" +
    D.message.en + "\n\n" +
    D.event.nakath.title.en + " (" + D.event.nakath.title.si + "): " + D.event.nakath.time.en + " — " + D.event.nakath.desc.en + "\n" +
    "Dress code: " + D.dressCode.en + "\n" +
    "RSVP " + D.rsvp.deadlineText.en + "\n" + pageUrl;

  var gcal = $("#gcal");
  if (gcal) {
    gcal.href = "https://calendar.google.com/calendar/render?action=TEMPLATE" +
      "&text=" + enc(calTitle) +
      "&dates=" + utcStamp(startMs) + "/" + utcStamp(endMs) +
      "&details=" + enc(calDetails) +
      "&location=" + enc(calLoc) +
      "&ctz=Asia/Colombo";
  }

  function icsEsc(s) { return String(s).replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;"); }
  function fold(line) {
    var out = [];
    while (line.length > 70) { out.push(line.slice(0, 70)); line = " " + line.slice(70); }
    out.push(line);
    return out.join("\r\n");
  }
  var ics = $("#ics");
  if (ics) {
    var lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Everlume//Grand Opening Invitation//EN",
      "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      "UID:grand-opening-" + utcStamp(startMs) + "@invitation",
      "DTSTAMP:" + utcStamp(Date.now()),
      "DTSTART:" + utcStamp(startMs),
      "DTEND:" + utcStamp(endMs),
      "SUMMARY:" + icsEsc(calTitle),
      "DESCRIPTION:" + icsEsc(calDetails),
      "LOCATION:" + icsEsc(calLoc),
      "GEO:" + D.venue.lat + ";" + D.venue.lng,
      "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:" + icsEsc(calTitle + " — tomorrow"), "END:VALARM",
      "BEGIN:VALARM", "TRIGGER:-PT2H", "ACTION:DISPLAY", "DESCRIPTION:" + icsEsc(calTitle), "END:VALARM",
      "END:VEVENT", "END:VCALENDAR"
    ].map(fold);
    ics.href = "data:text/calendar;charset=utf-8," + enc(lines.join("\r\n"));
    ics.setAttribute("download", D.hotel.name.en.replace(/\s+/g, "-") + "-Grand-Opening.ics");
  }

  /* ---------------- copy address ---------------- */
  var copyAddr = $("#copyAddr");
  if (copyAddr) copyAddr.addEventListener("click", function () {
    copyText(D.venue.name.en + ", " + D.venue.address.en).then(function () { toast("ලිපිනය පිටපත් විය", "Address copied"); });
  });

  /* ---------------- RSVP ---------------- */
  var form = $("#rsvpForm"), thanks = $("#rsvpThanks"), closed = $("#rsvpClosed");
  var KEY = D.meta.storageKey;
  var maxGuests = A.seats || D.rsvp.maxGuests || 4;
  var guests = A.seats ? A.seats : 1;
  var gOut = $("#f-guests"), gField = $("#guestsField");
  var stepBtns = $$(".stepper__btn");

  function renderGuests() {
    gOut.textContent = guests;
    stepBtns.forEach(function (b) {
      var st = +b.getAttribute("data-step");
      b.disabled = st < 0 ? guests <= 1 : guests >= maxGuests;
    });
  }
  stepBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      guests = Math.max(1, Math.min(maxGuests, guests + (+b.getAttribute("data-step"))));
      renderGuests();
    });
  });
  renderGuests();

  if (A.seats) {
    var seatsEl = $("#rsvpSeats");
    seatsEl.innerHTML = '<span class="si" lang="si">ආසන ' + A.seats + " ක් වෙන් කර ඇත</span> · Admits " + A.seats;
    seatsEl.hidden = false;
  }
  if (A.guest) $("#f-name").value = A.guest;

  $$('input[name="attending"]').forEach(function (r) {
    r.addEventListener("change", function () {
      gField.classList.toggle("is-disabled", form.attending.value === "no");
    });
  });

  function validPhone(v) {
    var d = v.replace(/[\s\-().]/g, "");
    return /^(?:\+94|0094|94|0)?[1-9]\d{8}$/.test(d);
  }
  function setErr(name, msg) {
    var field = $("#f-" + name).closest(".field"), el = $("#err-" + name);
    field.classList.toggle("is-invalid", !!msg);
    el.innerHTML = msg ? biHTML(msg.si, msg.en) : "";
  }
  ["name", "phone"].forEach(function (n) {
    $("#f-" + n).addEventListener("input", function () { setErr(n, null); });
  });

  function buildMessage(r) {
    var yes = r.attending === "yes";
    var out = [
      "✨ RSVP — " + D.hotel.name.en + " " + D.hero.title.en,
      "✨ " + D.hotel.name.si + " — " + D.hero.title.si,
      "",
      "👤 නම / Name: " + r.name,
      "📞 දුරකථන / Phone: " + r.phone,
      (yes ? "✅ " : "🙏 ") + "පැමිණීම / Attendance: " + (yes ? "සතුටින් සහභාගී වෙමි · Joyfully Accept" : "කණගාටුයි, සහභාගී විය නොහැක · Regretfully Decline")
    ];
    if (yes) out.push("👥 අමුත්තන් / Guests: " + r.guests);
    if (r.message) out.push("💬 " + r.message);
    out.push("", "📅 " + D.event.dateText.en + " · " + D.event.timeText.en);
    return out.join("\n");
  }

  function showThanks(r) {
    var yes = r.attending === "yes";
    var party = yes && r.guests > 1 ? " and your party of " + r.guests : "";
    $("#thanksText").innerHTML = yes
      ? biHTML("මෙම සුබ මොහොත ඔබ සමඟ සැමරීමට අපි බලාපොරොත්තු වෙමු.", "We look forward to welcoming you" + party + ".")
      : biHTML("ඔබගේ පණිවිඩයට ස්තූතියි. ඔබව මඟ හැරීම අපට කණගාටුවකි.", "Thank you for letting us know — you will be missed.");
    $("#thanksText").insertAdjacentHTML("beforeend",
      '<span class="en" style="margin-top:10px;font-size:15px;opacity:.75">' +
      (r.via === "email" ? "Please make sure the email was sent from your mail app." : "Please make sure you tapped Send in WhatsApp.") + "</span>");
    form.hidden = true;
    thanks.hidden = false;
  }

  var lastVia = "whatsapp";
  $$(".rsvp__actions [data-via]").forEach(function (b) {
    b.addEventListener("click", function () { lastVia = b.getAttribute("data-via"); });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var via = (e.submitter && e.submitter.getAttribute("data-via")) || lastVia;
    lastVia = "whatsapp";
    var name = $("#f-name").value.replace(/\s+/g, " ").trim();
    var phone = $("#f-phone").value.trim();
    var bad = null;
    if (!name) { setErr("name", { si: "කරුණාකර ඔබගේ නම ඇතුළත් කරන්න", en: "Please enter your name" }); bad = bad || "name"; }
    if (!validPhone(phone)) { setErr("phone", { si: "වලංගු දුරකථන අංකයක් ඇතුළත් කරන්න", en: "Please enter a valid phone number (e.g. 077 123 4567)" }); bad = bad || "phone"; }
    if (bad) { $("#f-" + bad).focus(); return; }

    var r = {
      name: name, phone: phone,
      attending: form.attending.value,
      guests: form.attending.value === "yes" ? guests : 0,
      message: $("#f-msg").value.trim(),
      via: via, at: Date.now()
    };
    var text = buildMessage(r);

    if (via === "email") {
      location.href = "mailto:" + D.rsvp.email +
        "?subject=" + enc("RSVP — " + name + " · " + D.hotel.name.en + " Grand Opening") +
        "&body=" + enc(text);
    } else {
      var url = "https://wa.me/" + D.rsvp.whatsapp + "?text=" + enc(text);
      var w = window.open(url, "_blank");
      if (!w) location.href = url;
    }

    save(KEY, r);
    showThanks(r);
    if (window.Sound) Sound.success();
    if (window.Dust) {
      var rect = thanks.getBoundingClientRect();
      Dust.burst(rect.left + rect.width / 2, rect.top + 50, { count: 90, power: .7 });
    }
  });

  $("#rsvpEdit").addEventListener("click", function () {
    var r = load(KEY) || {};
    drop(KEY);
    if (r.name) $("#f-name").value = r.name;
    if (r.phone) $("#f-phone").value = r.phone;
    if (r.attending) { form.attending.value = r.attending; gField.classList.toggle("is-disabled", r.attending === "no"); }
    if (r.guests) { guests = Math.min(maxGuests, r.guests); renderGuests(); }
    if (r.message) $("#f-msg").value = r.message;
    thanks.hidden = true;
    form.hidden = false;
    $("#f-name").focus();
  });

  if (Date.now() > new Date(D.rsvp.deadline).getTime()) {
    form.hidden = true;
    closed.hidden = false;
  } else {
    var saved = load(KEY);
    if (saved && saved.name) showThanks(saved);
  }

  /* ---------------- share ---------------- */
  function cleanUrl() { return location.href.split("#")[0].split("?")[0]; }
  function shareText() { return D.meta.shareText.si + "\n" + D.meta.shareText.en; }
  $$("[data-share]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var mode = btn.getAttribute("data-share"), url = cleanUrl(), text = shareText();
      if (mode === "native") {
        if (navigator.share) {
          navigator.share({ title: document.title, text: text, url: url }).catch(function () {});
          return;
        }
        mode = "copy";
      }
      if (mode === "whatsapp") {
        window.open("https://wa.me/?text=" + enc(text + "\n" + url), "_blank");
        return;
      }
      copyText(url).then(function (ok) {
        ok ? toast("සබැඳිය පිටපත් විය", "Link copied") : toast("", url);
      });
    });
  });

  /* ---------------- dock ---------------- */
  var soundBtn = $("#dockSound");
  soundBtn.addEventListener("click", function () {
    var on = !Sound.isEnabled();
    Sound.setEnabled(on);
    soundBtn.setAttribute("aria-pressed", on ? "true" : "false");
    toast(on ? "ශබ්දය සක්‍රියයි" : "ශබ්දය නිහඬයි", on ? "Sound on" : "Sound off");
  });
  $("#dockReplay").addEventListener("click", function () {
    if (window.Opening) Opening.replay();
  });

  /* ---------------- scroll reveals & count-ups ---------------- */
  function countUp(el) {
    var to = +el.getAttribute("data-count");
    if (!hasGsap || reduce) { el.textContent = to; return; }
    var o = { v: 0 };
    gsap.to(o, { v: to, duration: 2, ease: "power2.out", onUpdate: function () { el.textContent = Math.round(o.v); } });
  }

  if (hasST && !reduce) {
    $$("[data-reveal]").forEach(function (el) {
      gsap.fromTo(el, { y: 38, opacity: 0 }, {
        y: 0, opacity: 1, duration: 1.1, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 90%", once: true }
      });
    });
    $$(".tl").forEach(function (li) {
      gsap.fromTo(li, { x: -16, opacity: 0 }, {
        x: 0, opacity: 1, duration: .8, ease: "power3.out",
        scrollTrigger: { trigger: li, start: "top 88%", once: true }
      });
    });
    gsap.fromTo(".timeline__fill", { scaleY: 0 }, {
      scaleY: 1, ease: "none",
      scrollTrigger: { trigger: "#timeline", start: "top 70%", end: "bottom 65%", scrub: .6 }
    });
    $$("[data-count]").forEach(function (el) {
      el.textContent = "0";
      ScrollTrigger.create({ trigger: el, start: "top 92%", once: true, onEnter: function () { countUp(el); } });
    });
  }

  A.afterOpen = function () {
    if (hasST) ScrollTrigger.refresh();
  };
})();
