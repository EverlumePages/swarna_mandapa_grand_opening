/* ==========================================================================
   RENDER — builds the cover texts, hero card and every section from INVITE.
   Exposes window.APP (shared helpers + personalisation) for the other scripts.
   ========================================================================== */
(function () {
  "use strict";
  var D = window.INVITE;

  /* ---------------- helpers ---------------- */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function si(text, cls) { return text ? '<span class="si ' + (cls || "") + '" lang="si">' + esc(text) + "</span>" : ""; }
  function en(text, cls) { return text ? '<span class="en ' + (cls || "") + '">' + esc(text) + "</span>" : ""; }
  function bi(o, siCls, enCls) { return si(o.si, siCls) + en(o.en, enCls); }

  function fmtTime(hm) {
    var p = hm.split(":"), h = +p[0], m = p[1];
    var pm = h >= 12, h12 = ((h + 11) % 12) + 1;
    return { en: h12 + ":" + m + " " + (pm ? "PM" : "AM"), si: (pm ? "ප.ව. " : "පෙ.ව. ") + h12 + "." + m };
  }

  /* ---------------- icon set (24×24, stroke = currentColor) ---------------- */
  var ICONS = {
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4M7.5 13h2M11 13h2M14.5 13h2M7.5 16.5h2M11 16.5h2"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    pin: '<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
    lamp: '<path d="M12 3.2c1.3 1.6 1.6 2.9 0 4.3-1.6-1.4-1.3-2.7 0-4.3z"/><path d="M5.5 9.5h13c0 2-2.9 3.3-6.5 3.3S5.5 11.5 5.5 9.5z"/><path d="M12 12.8V19M8.5 21h7M10 19h4"/>',
    drum: '<ellipse cx="5.5" cy="12" rx="2" ry="4.5"/><ellipse cx="18.5" cy="12" rx="2" ry="4.5"/><path d="M5.5 7.5h13M5.5 16.5h13M8 7.5l2.5 9M11.5 7.5l2.5 9M15 7.5l2.3 8.4"/>',
    lotus: '<path d="M12 18c-2.5-2-3.5-5-3-9 2 1.2 3 3.5 3 6 0-2.5 1-4.8 3-6 .5 4-.5 7-3 9z"/><path d="M12 18c-3.5 0-6.5-1.8-8-5 2.5-.4 5 .4 6.6 2.2M12 18c3.5 0 6.5-1.8 8-5-2.5-.4-5 .4-6.6 2.2M6 20.5h12"/>',
    dancer: '<circle cx="12" cy="4.6" r="1.8"/><path d="M12 6.8v5.7M12 8.6 6.8 6.4M12 8.6l5.2-2.2M6.8 6.4 5.4 4.6M17.2 6.4l1.4-1.8M12 12.5l-3.8 7.3M12 12.5l3.8 7.3M9.3 13.5h5.4"/>',
    scissors: '<circle cx="6" cy="17.5" r="2.5"/><circle cx="6" cy="6.5" r="2.5"/><path d="M8.1 8 20 17M8.1 16 20 7"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"/>',
    palace: '<path d="M3 21h18M5 21V10h14v11M4 10l8-6 8 6M12 4V2M9.5 21v-4.5a2.5 2.5 0 0 1 5 0V21M7.5 13v2M16.5 13v2"/>',
    bowl: '<path d="M3.5 12h17a8.5 8.5 0 0 1-17 0z"/><path d="M9 21h6M8.5 8.5c.8-1.2 2-1.2 2.8 0s2 1.2 2.8 0"/><path d="M8 14.5l2 2 2-2 2 2 2-2" opacity=".7"/>',
    dining: '<path d="M7 3v6.5a2 2 0 0 0 2 2V21M11 3v6.5a2 2 0 0 1-2 2M9 3v6"/><path d="M17 21V3c-2 1-3.2 3.6-3.2 7.4H17"/>',
    dress: '<path d="M9 3l3 2.5L15 3l3 3-2.2 3V21H8.2V9L6 6z"/>',
    car: '<path d="M5 17h14M5 17v-4l2-5h10l2 5v4M5 13h14"/><circle cx="8" cy="17.5" r="1.6"/><circle cx="16" cy="17.5" r="1.6"/>',
    ticket: '<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z"/><path d="M14.5 7v10" stroke-dasharray="1.5 2"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5M12 14.5v2"/>',
    phone: '<path d="M5.2 3.8h3.4l1.8 4.6-2.3 1.4a11 11 0 0 0 6 6l1.4-2.3 4.6 1.8v3.4a1.6 1.6 0 0 1-1.7 1.6A16.6 16.6 0 0 1 3.6 5.5a1.6 1.6 0 0 1 1.6-1.7z"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.6 7.2 12 13l8.4-5.8"/>',
    whatsapp: '<path d="M4.4 19.6l1.2-3.7A8 8 0 1 1 8.4 18.6z"/><path d="M9.3 8.4c.3-.4.6-.4.9-.4h.4c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c-.1.2-.1.4 0 .5a6.4 6.4 0 0 0 2.4 2.4c.2.1.4.1.5 0l.6-.5c.2-.1.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.4c0 .3-.1.6-.6.9-.6.3-1.5.4-2.7-.1a8.4 8.4 0 0 1-4.5-4.5c-.5-1.2-.4-2.1 0-2.6z"/>',
    share: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    mute: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/><path d="M3 3l18 18"/>',
    replay: '<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    bed: '<path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.8"/>',
    chandelier: '<path d="M12 2v4M9 6h6l2 4H7zM5 10.5c0 2 3 3.2 7 3.2s7-1.2 7-3.2M7.5 13.5 6.5 17M12 13.7V17M16.5 13.5l1 3.5"/><circle cx="6.5" cy="18.5" r="1"/><circle cx="12" cy="18.5" r="1"/><circle cx="17.5" cy="18.5" r="1"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8-5.3-2.8-5.3 2.8 1-5.8L3.5 9.7l5.9-.9z"/>',
    leaf: '<path d="M5 19c0-8 5-14 14-14 0 9-6 14-14 14z"/><path d="M5 19l8-8"/>',
    pool: '<path d="M3 15c2 0 2 1.5 4.5 1.5S9.5 15 12 15s2.5 1.5 4.5 1.5S19 15 21 15M3 19c2 0 2 1.5 4.5 1.5S9.5 19 12 19s2.5 1.5 4.5 1.5S19 19 21 19M8 13V5.5a2 2 0 0 1 4 0M16 13V5.5a2 2 0 0 0-4 0M8 9h8"/>',
    mountain: '<path d="M2.5 19.5 9 10l4 5.5 3-3.5 5.5 7.5z"/><circle cx="17" cy="6.5" r="1.8"/>',
    gcal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4M12 12.5v5M9.5 15h5"/>',
    download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
    nav: '<path d="M3 11l18-8-8 18-2-8z"/>',
    copy: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    users: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5.5M17.5 19a5 5 0 0 0-2.5-4.3"/>',
    arrow: '<path d="M12 5v14M6 13l6 6 6-6"/>'
  };
  function icon(name, cls) {
    return '<svg class="ico ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[name] || ICONS.star) + "</svg>";
  }

  /* ---------------- ornaments ---------------- */
  var CORNERS = ["tl", "tr", "bl", "br"].map(function (c) {
    return '<svg class="corner corner--' + c + '" aria-hidden="true"><use href="#corner"/></svg>';
  }).join("");
  var DIVIDER = '<svg class="divider" viewBox="0 0 200 20" aria-hidden="true"><use href="#divider"/></svg>';

  // Punkalasa — the Sri Lankan "pot of abundance", a symbol of prosperity at every auspicious opening.
  var PUNKALASA =
    '<svg class="punkalasa" viewBox="0 0 120 132" aria-hidden="true">' +
    '<g fill="none" stroke="#d9b45a" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M60 58C60.5 42 59.5 26 60 10"/>' +
    '<path d="M60 58C58 40 48 26 36 16"/><path d="M60 58C62 40 72 26 84 16"/>' +
    '<path d="M60 58C54 46 40 38 24 34"/><path d="M60 58C66 46 80 38 96 34"/>' +
    '<path d="M46 62C34 55 21 57 11 68c14 3 27 1 35-6z"/><path d="M74 62c12-7 25-5 35 6-14 3-27 1-35-6z"/>' +
    '<path d="M28 64c6-3 12-4 18-2M92 64c-6-3-12-4-18-2" opacity=".6"/>' +
    '<path d="M43 59.5c11-1 23-1 34 0"/>' +
    '<path d="M46 60c0 4 2 6 4 7-16 6-24 18-22 32 2 14 14 22 32 22s30-8 32-22c2-14-6-26-22-32 2-1 4-3 4-7"/>' +
    '<path d="M31 86c19-2 39-2 58 0M30 96.5c20-2 40-2 60 0" opacity=".75"/>' +
    '<path d="M44 91.2l4 2.6 4-2.6 4 2.6 4-2.6 4 2.6 4-2.6 4 2.6 4-2.6" stroke-width="1" opacity=".8"/>' +
    '<path d="M46 124c9-.6 19-.6 28 0M40 128.5c13-.6 27-.6 40 0"/>' +
    "</g>" +
    '<g fill="#f5d77a">' +
    '<circle cx="60" cy="10" r="2.2"/><circle cx="60" cy="22" r="1.5"/><circle cx="60" cy="34" r="1.5"/><circle cx="60" cy="46" r="1.4"/>' +
    '<circle cx="36" cy="16" r="2"/><circle cx="45" cy="26" r="1.4"/><circle cx="52" cy="38" r="1.3"/>' +
    '<circle cx="84" cy="16" r="2"/><circle cx="75" cy="26" r="1.4"/><circle cx="68" cy="38" r="1.3"/>' +
    '<circle cx="24" cy="34" r="2"/><circle cx="36" cy="39" r="1.4"/><circle cx="48" cy="46" r="1.3"/>' +
    '<circle cx="96" cy="34" r="2"/><circle cx="84" cy="39" r="1.4"/><circle cx="72" cy="46" r="1.3"/>' +
    "</g></svg>";

  // Traditional Sri Lankan standing oil lamp (පහන) with flickering wicks.
  var LAMP =
    '<svg class="lamp" viewBox="0 0 80 150" aria-hidden="true">' +
    '<defs><radialGradient id="flameGrad" cx=".5" cy=".75" r=".7">' +
    '<stop offset="0" stop-color="#fffbe6"/><stop offset=".35" stop-color="#ffe08a"/><stop offset=".75" stop-color="#f0a23a"/><stop offset="1" stop-color="#d06a12" stop-opacity="0"/>' +
    "</radialGradient></defs>" +
    '<g class="lamp__flames" fill="url(#flameGrad)">' +
    '<path class="flame" d="M14 41c-4.5-6-1.5-11 0-16 3.5 4.5 5 10 0 16z"/>' +
    '<path class="flame" d="M27 40c-4.5-6-1.5-11 0-16 3.5 4.5 5 10 0 16z"/>' +
    '<path class="flame" d="M53 40c-4.5-6-1.5-11 0-16 3.5 4.5 5 10 0 16z"/>' +
    '<path class="flame" d="M66 41c-4.5-6-1.5-11 0-16 3.5 4.5 5 10 0 16z"/>' +
    "</g>" +
    '<g fill="none" stroke="#d9b45a" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M6 42c22-1.4 46-1.4 68 0 0 9-15 16-34 16S6 51 6 42z"/>' +
    '<path d="M40 42c.4-6 .3-11 0-15"/><path d="M36 27c1-5 7-5 8 0-1 2-7 2-8 0z"/><path d="M40 22c2-3 5-3 6-1"/>' +
    '<path d="M30 58c0 4 4 6.5 10 6.5S50 62 50 58"/>' +
    '<path d="M40 64.5c.3 22 .3 44 0 66"/>' +
    '<ellipse cx="40" cy="76" rx="7" ry="3.4"/><ellipse cx="40" cy="97" rx="5" ry="2.8"/><ellipse cx="40" cy="117" rx="8.5" ry="3.6"/>' +
    '<path d="M28.5 131h23l5 11h-33z"/><path d="M17 146c15-.6 31-.6 46 0"/>' +
    "</g></svg>";

  /* ---------------- personalisation ---------------- */
  var params = new URLSearchParams(location.search);
  var guest = (params.get("to") || params.get("guest") || "").replace(/\s+/g, " ").trim().slice(0, 60);
  var seatsRaw = parseInt(params.get("seats"), 10);
  var seats = isFinite(seatsRaw) && seatsRaw > 0 ? Math.min(seatsRaw, 20) : null;

  window.APP = {
    data: D, params: params, guest: guest, seats: seats,
    skip: params.has("skip"),
    esc: esc, icon: icon, fmtTime: fmtTime
  };

  /* ---------------- cover ---------------- */
  var $ = function (id) { return document.getElementById(id); };
  $("loaderMono").textContent = D.hotel.monogram;
  document.title = D.meta.pageTitle;

  if (guest) {
    document.documentElement.classList.add("has-guest"); // reserves room above the card for the name
    $("coverEyebrow").innerHTML = bi(D.cover.eyebrowGuest);
    $("coverGuest").textContent = guest;
  } else {
    $("coverEyebrow").innerHTML = bi(D.cover.eyebrowDefault);
    $("coverGuest").hidden = true;
  }

  /* ---------------- hero card ---------------- */
  var lettersHTML = D.hero.title.en.toUpperCase().split("").map(function (ch) {
    return ch === " " ? '<span class="ch sp"> </span>' : '<span class="ch">' + esc(ch) + "</span>";
  }).join("");

  $("cardContent").innerHTML =
    '<p class="hc-greet">' +
      '<span class="hc-greet__si gold" lang="si" data-wipe>' + esc(D.hero.greeting.si) + "</span>" +
      '<span class="hc-greet__en script" data-hero>' + esc(D.hero.greeting.en) + "</span>" +
    "</p>" +
    '<span class="hc-div" data-line>' + DIVIDER + "</span>" +
    '<p class="hc-invite" data-hero>' + bi(D.hero.invite) + "</p>" +
    '<h1 class="hc-title">' +
      '<span class="hc-title__si gold" lang="si" data-wipe>' + esc(D.hero.title.si) + "</span>" +
      '<span class="hc-title__en" aria-label="' + esc(D.hero.title.en) + '">' + lettersHTML + "</span>" +
    "</h1>" +
    '<p class="hc-name">' +
      '<span class="hc-name__si gold" lang="si" data-wipe>' + esc(D.hotel.name.si) + "</span>" +
      '<span class="hc-name__en" data-hero>' + esc(D.hotel.name.en.toUpperCase()) + "</span>" +
      '<span class="hc-name__sub" data-hero>' + esc(D.hotel.suffix.en) + " · " + esc(D.hotel.city.en) + "</span>" +
    "</p>" +
    '<span class="hc-div" data-line>' + DIVIDER + "</span>" +
    '<p class="hc-date" data-hero>' +
      '<span class="hc-date__num">' + esc(D.event.dateShort) + "</span>" +
      '<span class="hc-date__day">' + si(D.event.day.si) + " · " + esc(D.event.day.en) + "</span>" +
    "</p>" +
    (guest
      ? '<p class="hc-guest" data-hero>' + si(D.hero.guestPrefix.si) + " · " + esc(D.hero.guestPrefix.en) + ' <span class="hc-guest__name" data-guest></span></p>'
      : "");

  /* ---------------- section builder ---------------- */
  function head(o, id) {
    return '<header class="head" data-reveal>' +
      '<p class="head__si gold" lang="si">' + esc(o.si) + "</p>" +
      '<h2 class="head__en"' + (id ? ' id="' + id + '"' : "") + ">" + esc(o.en) + "</h2>" +
      DIVIDER + "</header>";
  }

  var host = D.people.filter(function (p) { return /host/i.test(p.role.en); })[0] || D.people[D.people.length - 1];
  var html = "";

  /* 1 — invitation letter */
  html +=
    '<section class="section" id="invitation" aria-labelledby="h-invitation">' +
      head({ si: "ආරාධනාව", en: "The Invitation" }, "h-invitation") +
      '<div class="panel panel--letter" data-reveal>' + CORNERS +
        '<div class="letter__orn">' + PUNKALASA + "</div>" +
        (guest ? '<p class="letter__dear">' + si(D.hero.guestPrefix.si) + " " + esc(D.hero.guestPrefix.en) + ' <span data-guest></span>,</p>' : "") +
        '<p class="letter__si" lang="si">' + esc(D.message.si) + "</p>" +
        '<p class="letter__en">' + esc(D.message.en) + "</p>" +
        '<p class="letter__bless">' + si(D.message.blessing.si, "gold") + en(D.message.blessing.en) + "</p>" +
        '<div class="letter__sign">' +
          '<span class="script">' + esc(D.closing.compliments.en) + "</span>" +
          '<span class="letter__host">' + bi(host.name) + "</span>" +
          '<span class="letter__role">' + bi(host.desc) + "</span>" +
        "</div>" +
      "</div>" +
    "</section>";

  /* 2 — countdown */
  var units = [
    { k: "d", si: "දින", en: "Days" }, { k: "h", si: "පැය", en: "Hours" },
    { k: "m", si: "මිනිත්තු", en: "Minutes" }, { k: "s", si: "තත්පර", en: "Seconds" }
  ];
  html +=
    '<section class="section" id="countdown" aria-labelledby="h-countdown">' +
      head({ si: "සුබ මොහොත තෙක්", en: "Counting Down to the Celebration" }, "h-countdown") +
      '<div class="count" id="count" data-reveal>' +
        units.map(function (u) {
          return '<div class="count__unit"><span class="count__num" data-unit="' + u.k + '">00</span>' +
            '<span class="count__label">' + si(u.si) + en(u.en) + "</span></div>";
        }).join('<span class="count__sep" aria-hidden="true">✦</span>') +
      "</div>" +
      '<p class="count__done" id="countDone" hidden>' + si("උත්සවය ආරම්භ විය", "gold") + en("The celebration has begun") + "</p>" +
    "</section>";

  /* 3 — when & where */
  html +=
    '<section class="section" id="details" aria-labelledby="h-details">' +
      head({ si: "දිනය සහ ස්ථානය", en: "When & Where" }, "h-details") +
      '<div class="details">' +
        '<article class="info" data-reveal>' + icon("calendar", "info__ico") +
          '<p class="info__label">' + bi({ si: "දිනය", en: "Date" }) + "</p>" +
          '<p class="info__value">' + si(D.event.dateText.si) + en(D.event.dateText.en) + "</p></article>" +
        '<article class="info" data-reveal>' + icon("clock", "info__ico") +
          '<p class="info__label">' + bi({ si: "වේලාව", en: "Time" }) + "</p>" +
          '<p class="info__value">' + si(D.event.timeText.si) + en(D.event.timeText.en) + "</p></article>" +
        '<article class="info info--wide" data-reveal>' + icon("pin", "info__ico") +
          '<p class="info__label">' + bi({ si: "ස්ථානය", en: "Venue" }) + "</p>" +
          '<p class="info__value">' + si(D.venue.name.si) + en(D.venue.name.en) + "</p>" +
          '<p class="info__sub">' + si(D.venue.address.si) + en(D.venue.address.en) + "</p></article>" +
        '<article class="info info--nakath" data-reveal>' +
          '<div class="nakath__lamp"><span class="nakath__glow"></span>' + LAMP + "</div>" +
          '<div class="nakath__body">' +
            '<p class="info__label">' + bi(D.event.nakath.title) + "</p>" +
            '<p class="nakath__time">' + si(D.event.nakath.time.si, "gold") + '<span class="en">' + esc(D.event.nakath.time.en) + "</span></p>" +
            '<p class="info__sub">' + si(D.event.nakath.desc.si) + en(D.event.nakath.desc.en) + "</p>" +
          "</div></article>" +
      "</div>" +
      '<div class="cal" data-reveal>' +
        '<p class="cal__label">' + bi({ si: "දින දර්ශනයට එක් කරන්න", en: "Add to your calendar" }) + "</p>" +
        '<div class="cal__btns">' +
          '<a class="btn btn--gold" id="gcal" target="_blank" rel="noopener">' + icon("gcal") + "<span>Google Calendar</span></a>" +
          '<a class="btn btn--ghost" id="ics" download="Grand-Opening.ics">' + icon("download") + "<span>Apple / Outlook</span></a>" +
        "</div>" +
      "</div>" +
    "</section>";

  /* 4 — programme */
  html +=
    '<section class="section" id="programme" aria-labelledby="h-programme">' +
      head({ si: "උත්සව වැඩසටහන", en: "Order of Ceremony" }, "h-programme") +
      '<div class="panel panel--timeline" data-reveal>' + CORNERS +
        '<div class="timeline-wrap" id="timeline">' +
        '<span class="timeline__line" aria-hidden="true"><span class="timeline__fill"></span></span>' +
        '<ol class="timeline">' +
          D.programme.map(function (p) {
            var t = fmtTime(p.time);
            return '<li class="tl' + (p.highlight ? " tl--hl" : "") + '">' +
              '<span class="tl__dot">' + icon(p.icon) + "</span>" +
              '<div class="tl__body">' +
                '<p class="tl__time"><span class="en">' + esc(t.en) + "</span>" + si(t.si) + "</p>" +
                '<p class="tl__si" lang="si">' + esc(p.si) + "</p>" +
                '<p class="tl__en">' + esc(p.en) + "</p>" +
                (p.highlight ? '<span class="tl__badge">' + icon("star") + si(D.event.nakath.title.si) + " · " + esc(D.event.nakath.title.en) + "</span>" : "") +
              "</div></li>";
          }).join("") +
        "</ol></div>" +
      "</div>" +
    "</section>";

  /* 5 — distinguished guests & hosts */
  html +=
    '<section class="section" id="guests" aria-labelledby="h-guests">' +
      head({ si: "ගෞරවනීය අමුත්තන්", en: "Distinguished Guests" }, "h-guests") +
      '<div class="people">' +
        D.people.map(function (p) {
          return '<article class="person' + (p.featured ? " person--featured" : "") + '" data-reveal>' +
            '<div class="person__seal"><span>' + esc(p.initials) + "</span></div>" +
            '<p class="person__role">' + bi(p.role) + "</p>" +
            '<p class="person__name">' + si(p.name.si) + en(p.name.en) + "</p>" +
            '<p class="person__desc">' + bi(p.desc) + "</p>" +
          "</article>";
        }).join("") +
      "</div>" +
    "</section>";

  /* 6 — hotel highlights */
  html +=
    '<section class="section" id="hotel" aria-labelledby="h-hotel">' +
      head({ si: "හෝටලයේ විශේෂත්වය", en: "A Glimpse of the Hotel" }, "h-hotel") +
      '<p class="tagline" data-reveal>' + si(D.hotel.tagline.si, "gold") + en(D.hotel.tagline.en) + "</p>" +
      '<div class="stats">' +
        D.highlights.stats.map(function (s) {
          return '<div class="stat" data-reveal>' + icon(s.icon, "stat__ico") +
            '<p class="stat__num"><span data-count="' + s.value + '">' + s.value + "</span>" + esc(s.suffix) + "</p>" +
            '<p class="stat__label">' + si(s.si) + en(s.en) + "</p></div>";
        }).join("") +
      "</div>" +
      '<ul class="features" data-reveal>' +
        D.highlights.features.map(function (f) {
          return '<li class="feature">' + icon(f.icon) + "<span>" + si(f.si) + en(f.en) + "</span></li>";
        }).join("") +
      "</ul>" +
    "</section>";

  /* 7 — venue map */
  var mapSrc = "https://maps.google.com/maps?q=" + D.venue.lat + "," + D.venue.lng + "&z=15&output=embed";
  var dirHref = "https://www.google.com/maps/dir/?api=1&destination=" + D.venue.lat + "," + D.venue.lng;
  html +=
    '<section class="section" id="venue" aria-labelledby="h-venue">' +
      head({ si: "පැමිණෙන මඟ", en: "Getting There" }, "h-venue") +
      '<div class="panel panel--map" data-reveal>' + CORNERS +
        '<div class="map"><iframe title="Venue map" src="' + esc(mapSrc) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>' +
        '<div class="map__info">' +
          '<p class="map__name">' + si(D.venue.name.si, "gold") + en(D.venue.name.en) + "</p>" +
          '<p class="map__addr">' + icon("pin") + "<span>" + si(D.venue.address.si) + en(D.venue.address.en) + "</span></p>" +
          '<p class="map__land">' + bi(D.venue.landmark) + "</p>" +
          '<div class="map__btns">' +
            '<a class="btn btn--gold" href="' + esc(dirHref) + '" target="_blank" rel="noopener">' + icon("nav") + "<span>" + si("මඟ පෙන්වීම") + en("Get Directions") + "</span></a>" +
            '<button class="btn btn--ghost" type="button" id="copyAddr">' + icon("copy") + "<span>" + si("ලිපිනය පිටපත් කරන්න") + en("Copy Address") + "</span></button>" +
          "</div>" +
        "</div>" +
      "</div>" +
    "</section>";

  /* 8 — dress code & notes */
  html +=
    '<section class="section" id="notes" aria-labelledby="h-notes">' +
      head({ si: "ආගන්තුක සටහන්", en: "Guest Notes" }, "h-notes") +
      '<div class="dress" data-reveal>' + icon("dress", "dress__ico") +
        '<div><p class="info__label">' + bi({ si: "ඇඳුම් පැළඳුම්", en: "Dress Code" }) + "</p>" +
        '<p class="dress__value">' + si(D.dressCode.si, "gold") + en(D.dressCode.en) + "</p></div>" +
      "</div>" +
      '<ul class="notes">' +
        D.notes.map(function (n) {
          return '<li class="note" data-reveal>' + icon(n.icon) + "<span>" + si(n.si) + en(n.en) + "</span></li>";
        }).join("") +
      "</ul>" +
    "</section>";

  /* 9 — RSVP */
  html +=
    '<section class="section" id="rsvp" aria-labelledby="h-rsvp">' +
      head({ si: "පැමිණීම තහවුරු කරන්න", en: "Kindly RSVP" }, "h-rsvp") +
      '<div class="panel panel--rsvp" data-reveal>' + CORNERS +
        '<p class="rsvp__deadline">' + icon("clock") + "<span>" + si(D.rsvp.deadlineText.si + " ප්‍රතිචාර දක්වන්න") + en("Kindly respond " + D.rsvp.deadlineText.en) + "</span></p>" +
        '<p class="rsvp__seats" id="rsvpSeats" hidden></p>' +

        '<form class="rsvp" id="rsvpForm" novalidate>' +
          '<div class="field"><label for="f-name">' + si("නම") + en("Full Name") + "</label>" +
            '<input id="f-name" name="name" type="text" autocomplete="name" maxlength="60" required>' +
            '<p class="field__err" id="err-name"></p></div>' +
          '<div class="field"><label for="f-phone">' + si("දුරකථන අංකය") + en("Phone Number") + "</label>" +
            '<input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="07X XXX XXXX" maxlength="16" required>' +
            '<p class="field__err" id="err-phone"></p></div>' +
          '<fieldset class="field choices"><legend>' + si("පැමිණීම") + en("Attendance") + "</legend>" +
            '<div class="choices__row">' +
            '<label class="choice"><input type="radio" name="attending" value="yes" checked><span class="choice__box">' + icon("check") + si("සතුටින් සහභාගී වෙමි") + en("Joyfully Accept") + "</span></label>" +
            '<label class="choice"><input type="radio" name="attending" value="no"><span class="choice__box">' + icon("lotus") + si("කණගාටුයි, සහභාගී විය නොහැක") + en("Regretfully Decline") + "</span></label>" +
          "</div></fieldset>" +
          '<div class="field guests-field" id="guestsField"><span class="field__label" id="lbl-guests">' + si("අමුත්තන් ගණන") + en("Number of Guests") + "</span>" +
            '<div class="stepper" role="group" aria-labelledby="lbl-guests">' +
              '<button type="button" class="stepper__btn" data-step="-1" aria-label="Fewer guests">−</button>' +
              '<output class="stepper__val" id="f-guests" aria-live="polite">1</output>' +
              '<button type="button" class="stepper__btn" data-step="1" aria-label="More guests">+</button>' +
            "</div></div>" +
          '<div class="field"><label for="f-msg">' + si("සුබ පැතුම් / පණිවිඩය") + en("Message (optional)") + "</label>" +
            '<textarea id="f-msg" name="message" rows="3" maxlength="300"></textarea></div>' +
          '<div class="rsvp__actions">' +
            '<button class="btn btn--gold btn--lg" type="submit" data-via="whatsapp">' + icon("whatsapp") + "<span>" + si("WhatsApp හරහා යවන්න") + en("Send via WhatsApp") + "</span></button>" +
            '<button class="btn btn--ghost" type="submit" data-via="email">' + icon("mail") + "<span>" + si("ඊමේල් හරහා") + en("Send via Email") + "</span></button>" +
          "</div>" +
        "</form>" +

        '<div class="rsvp__thanks" id="rsvpThanks" hidden>' +
          '<div class="thanks__seal">' + icon("check") + "</div>" +
          '<p class="thanks__title">' + si("ස්තූතියි!", "gold") + en("Thank you!") + "</p>" +
          '<p class="thanks__text" id="thanksText"></p>' +
          '<button class="btn btn--ghost" type="button" id="rsvpEdit">' + icon("pen") + "<span>" + si("වෙනස් කරන්න") + en("Edit Response") + "</span></button>" +
        "</div>" +

        '<div class="rsvp__closed" id="rsvpClosed" hidden>' +
          '<p>' + si("ප්‍රතිචාර දැක්වීමේ කාලය අවසන් වී ඇත", "gold") + en("The RSVP period has closed. For assistance, please contact us below.") + "</p>" +
        "</div>" +
      "</div>" +
    "</section>";

  /* 10 — contacts & share */
  html +=
    '<section class="section" id="contact" aria-labelledby="h-contact">' +
      head({ si: "විමසීම් සඳහා", en: "For Inquiries" }, "h-contact") +
      '<div class="contacts">' +
        D.contacts.map(function (c) {
          var tel = c.phone.replace(/[^\d+]/g, "");
          return '<article class="contact" data-reveal>' +
            '<p class="contact__role">' + bi(c.role) + "</p>" +
            (c.name && c.name.en ? '<p class="contact__name">' + si(c.name.si) + en(c.name.en) + "</p>" : "") +
            '<div class="contact__btns">' +
              '<a class="chip" href="tel:' + esc(tel) + '">' + icon("phone") + "<span>" + esc(c.phone) + "</span></a>" +
              (c.whatsapp ? '<a class="chip" href="https://wa.me/' + esc(c.whatsapp) + '" target="_blank" rel="noopener">' + icon("whatsapp") + "<span>WhatsApp</span></a>" : "") +
            "</div></article>";
        }).join("") +
        '<article class="contact" data-reveal>' +
          '<p class="contact__role">' + bi({ si: "ඊමේල්", en: "Email" }) + "</p>" +
          '<div class="contact__btns"><a class="chip" href="mailto:' + esc(D.contactEmail) + '">' + icon("mail") + "<span>" + esc(D.contactEmail) + "</span></a></div>" +
        "</article>" +
      "</div>" +
      '<div class="share" data-reveal>' +
        '<p class="share__label">' + si("මෙම ආරාධනාව බෙදාගන්න") + en("Share this invitation") + "</p>" +
        '<div class="share__btns">' +
          '<button class="btn btn--gold" type="button" data-share="native">' + icon("share") + "<span>" + si("බෙදාගන්න") + en("Share") + "</span></button>" +
          '<button class="btn btn--ghost" type="button" data-share="whatsapp">' + icon("whatsapp") + "<span>WhatsApp</span></button>" +
          '<button class="btn btn--ghost" type="button" data-share="copy">' + icon("copy") + "<span>" + si("සබැඳිය") + en("Copy Link") + "</span></button>" +
        "</div>" +
      "</div>" +
    "</section>";

  /* footer */
  html +=
    '<footer class="footer" data-reveal>' +
      '<div class="footer__seal"><span>' + esc(D.hotel.monogram) + "</span></div>" +
      '<p class="footer__comp">' + si(D.closing.compliments.si, "gold") + '<span class="script">' + esc(D.closing.compliments.en) + "</span></p>" +
      '<p class="footer__from">' + bi(D.closing.from) + "</p>" +
      '<p class="footer__company">' + si(D.hotel.company.si) + en(D.hotel.company.en) + "</p>" +
      DIVIDER +
      (D.meta.credit ? '<p class="footer__credit">' + esc(D.meta.credit) + "</p>" : "") +
    "</footer>";

  $("content").innerHTML = html;

  /* ---------------- dock ---------------- */
  $("dock").innerHTML =
    '<button type="button" class="dock__btn" id="dockSound" aria-label="Sound on / off" aria-pressed="true">' + icon("music", "ico-on") + icon("mute", "ico-off") + '<span class="dock__tip">Sound</span></button>' +
    '<a class="dock__btn dock__btn--main" href="#rsvp" aria-label="RSVP">' + icon("pen") + '<span class="dock__txt">RSVP</span></a>' +
    '<button type="button" class="dock__btn" data-share="native" aria-label="Share">' + icon("share") + '<span class="dock__tip">Share</span></button>' +
    '<button type="button" class="dock__btn" id="dockReplay" aria-label="Replay opening">' + icon("replay") + '<span class="dock__tip">Replay</span></button>';

  /* fill personalised text safely */
  Array.prototype.forEach.call(document.querySelectorAll("[data-guest]"), function (el) { el.textContent = guest; });
})();
