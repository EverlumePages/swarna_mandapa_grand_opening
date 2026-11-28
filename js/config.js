/* ==========================================================================
   INVITATION DATA — edit this file only to reuse the invitation for a client.
   Every visible text is bilingual: { si: "සිංහල", en: "English" }.
   All people, numbers and addresses below are SAMPLE / FICTIONAL data.
   ========================================================================== */
window.INVITE = {
  meta: {
    pageTitle: "Swarna Mandapa · Grand Opening Invitation",
    shareText: {
      si: "ස්වර්ණ මණ්ඩප ග්‍රෑන්ඩ් හෝටලයේ මහා සමාරම්භක උත්සවයට ඔබට ආරාධනා!",
      en: "You're invited to the Grand Opening of Swarna Mandapa Grand Hotel & Spa, Kandy."
    },
    storageKey: "swarna-mandapa-rsvp-2027",
    credit: "Crafted with care by Everlume" // set to "" to hide
  },

  hotel: {
    name: { si: "ස්වර්ණ මණ්ඩප", en: "Swarna Mandapa" },
    suffix: { si: "ග්‍රෑන්ඩ් හෝටලය සහ ස්පා", en: "Grand Hotel & Spa" },
    city: { si: "මහනුවර", en: "Kandy" },
    monogram: "SM",
    tagline: { si: "රාජකීය සත්කාරයේ නව යුගයක්", en: "A new era of royal hospitality" },
    company: { si: "ස්වර්ණ මණ්ඩප හොටෙල්ස් (පුද්.) සමාගම", en: "Swarna Mandapa Hotels (Pvt) Ltd" }
  },

  cover: {
    eyebrowDefault: { si: "ඔබට විශේෂ ආරාධනාවක්", en: "A special invitation for you" },
    eyebrowGuest: { si: "ගරු", en: "Specially for" }
  },

  hero: {
    greeting: { si: "ආයුබෝවන්", en: "Ayubowan" },
    invite: { si: "ඔබට සාදරයෙන් ආරාධනා කරමු", en: "You are cordially invited to the" },
    title: { si: "මහා සමාරම්භක උත්සවය", en: "Grand Opening" },
    guestPrefix: { si: "ගරු", en: "Dear" }
  },

  event: {
    // ISO times with the Sri Lanka offset (+05:30)
    start: "2027-01-16T08:30:00+05:30",
    end: "2027-01-16T13:30:00+05:30",
    dateShort: "16 · 01 · 2027",
    day: { si: "සෙනසුරාදා", en: "Saturday" },
    dateText: { si: "2027 ජනවාරි 16 වන සෙනසුරාදා", en: "Saturday, 16th January 2027" },
    timeText: { si: "පෙ.ව. 8.30 සිට ප.ව. 1.30 දක්වා", en: "8:30 AM – 1:30 PM" },
    nakath: {
      time: { si: "පෙ.ව. 9.47", en: "9:47 AM" },
      title: { si: "සුබ නැකත", en: "Auspicious Time" },
      desc: {
        si: "සුබ නැකතින් සාම්ප්‍රදායික පහන දැල්වීම",
        en: "Lighting of the traditional oil lamp at the auspicious moment"
      }
    }
  },

  venue: {
    name: { si: "ස්වර්ණ මණ්ඩප ග්‍රෑන්ඩ් හෝටලය", en: "Swarna Mandapa Grand Hotel" },
    address: { si: "අංක 25, සංඝරාජ මාවත, මහනුවර", en: "No. 25, Sangaraja Mawatha, Kandy 20000" },
    landmark: { si: "මහනුවර වැව් ඉවුරේ", en: "On the shores of the Kandy Lake" },
    lat: 7.2926,
    lng: 80.6438
  },

  message: {
    si: "උඩරට රාජධානියේ හදවතේ, මහනුවර වැව් ඉවුරේ ඉදිවූ ස්වර්ණ මණ්ඩප ග්‍රෑන්ඩ් හෝටලයේ සුබ සමාරම්භය නිමිත්තෙන් පැවැත්වෙන මහා සමාරම්භක උත්සවය සඳහා ඔබට ගෞරවයෙන් ආරාධනා කරන්නෙමු.",
    en: "With great joy and gratitude, we cordially invite you to grace the Grand Opening of Swarna Mandapa Grand Hotel & Spa, a new jewel of royal hospitality in the heart of the hill capital.",
    blessing: {
      si: "ඔබගේ පැමිණීම අපට මහත් ආශිර්වාදයකි",
      en: "Your gracious presence would be our greatest blessing"
    }
  },

  // Programme. "time" is 24h HH:MM; Sinhala/English time labels are generated automatically.
  programme: [
    { time: "08:30", icon: "drum",     si: "අමුත්තන් පිළිගැනීම — මඟුල් බෙර නාදය සමඟ", en: "Arrival of Guests — welcomed with Magul Bera drums" },
    { time: "09:00", icon: "lotus",    si: "සර්ව ආගමික ආශිර්වාද", en: "Inter-faith Blessings" },
    { time: "09:20", icon: "dancer",   si: "උඩරට නර්තන පෙරහැර", en: "Kandyan Dance Procession" },
    { time: "09:47", icon: "lamp",     si: "සුබ නැකතින් සාම්ප්‍රදායික පහන දැල්වීම", en: "Lighting of the Traditional Oil Lamp at the Auspicious Time", highlight: true },
    { time: "10:00", icon: "scissors", si: "පීත්ත පටිය කැපීම සහ සමරු ඵලකය විවෘත කිරීම", en: "Ribbon Cutting & Unveiling of the Commemorative Plaque" },
    { time: "10:20", icon: "mic",      si: "සභාපතිතුමාගේ පිළිගැනීමේ කතාව", en: "Welcome Address by the Chairman" },
    { time: "10:40", icon: "mic",      si: "ප්‍රධාන ආරාධිත අමුත්තාගේ කතාව", en: "Address by the Chief Guest" },
    { time: "11:15", icon: "palace",   si: "හෝටලය නැරඹීම", en: "Grand Tour of the Hotel" },
    { time: "12:00", icon: "bowl",     si: "කිරිබත් සහ සාම්ප්‍රදායික රසකැවිලි", en: "Kiribath & Traditional Sweets" },
    { time: "12:30", icon: "dining",   si: "රාජකීය දිවා භෝජන සංග්‍රහය", en: "Royal Luncheon" }
  ],

  people: [
    {
      initials: "NJ",
      role: { si: "ප්‍රධාන ආරාධිත අමුත්තා", en: "Chief Guest" },
      name: { si: "මහාචාර්ය නලින් ජයසුන්දර", en: "Prof. Nalin Jayasundara" },
      desc: { si: "උරුම සංරක්ෂණ විශේෂඥ", en: "Heritage Conservation Specialist" },
      featured: true
    },
    {
      initials: "DS",
      role: { si: "ගෞරවනීය අමුත්තා", en: "Guest of Honour" },
      name: { si: "ශ්‍රීමතී දිලානි සමරකෝන්", en: "Mrs. Dilani Samarakoon" },
      desc: { si: "සංචාරක කර්මාන්ත උපදේශක", en: "Tourism Industry Advisor" }
    },
    {
      initials: "RD",
      role: { si: "සත්කාරකයින්", en: "Your Hosts" },
      name: { si: "රුවන් දිසානායක මහතා සහ මහත්මිය", en: "Mr. & Mrs. Ruwan Dissanayake" },
      desc: { si: "සභාපති සහ කළමනාකාර අධ්‍යක්ෂ", en: "Chairman & Managing Director" }
    }
  ],

  highlights: {
    stats: [
      { value: 108, suffix: "",  icon: "bed",        si: "සුඛෝපභෝගී කාමර", en: "Luxury Suites" },
      { value: 800, suffix: "",  icon: "chandelier", si: "රාජකීය ශාලාවේ ධාරිතාව", en: "Royal Ballroom Guests" },
      { value: 3,   suffix: "",  icon: "dining",     si: "විශේෂිත අවන්හල්", en: "Signature Restaurants" },
      { value: 5,   suffix: "★", icon: "star",       si: "තරු සුඛෝපභෝගී සේවය", en: "Star Luxury Service" }
    ],
    features: [
      { icon: "leaf",     si: "ආයුර්වේද ස්පා", en: "Ayurveda Spa" },
      { icon: "pool",     si: "වහල මත පිහිනුම් තටාකය", en: "Rooftop Infinity Pool" },
      { icon: "mountain", si: "වැව සහ කඳු දසුන", en: "Lake & Mountain Views" },
      { icon: "palace",   si: "උඩරට සම්ප්‍රදායික ගෘහ නිර්මාණය", en: "Kandyan Heritage Architecture" }
    ]
  },

  dressCode: { si: "විධිමත් ඇඳුම හෝ ජාතික ඇඳුම", en: "Formal or National Attire" },

  notes: [
    { icon: "car",    si: "නොමිලේ වාහන නැවැත්වීමේ සේවය", en: "Complimentary valet parking" },
    { icon: "clock",  si: "කරුණාකර මිනිත්තු 15 කට පෙර පැමිණෙන්න", en: "Kindly arrive 15 minutes early" },
    { icon: "ticket", si: "ඇතුල්වීමේදී මෙම ආරාධනාව ඉදිරිපත් කරන්න", en: "Please present this invitation at the entrance" },
    { icon: "lock",   si: "ආරාධිතයින්ට පමණි", en: "Admission by invitation only" }
  ],

  rsvp: {
    deadline: "2027-01-05T23:59:59+05:30",
    deadlineText: { si: "2027 ජනවාරි 05 ට පෙර", en: "by 5th January 2027" },
    whatsapp: "94771234567",          // international format, digits only (placeholder)
    email: "rsvp@example.lk",          // placeholder
    maxGuests: 4                       // default cap when no ?seats= is given
  },

  contacts: [
    { role: { si: "පිළිගැනීමේ කවුළුව", en: "Front Office" }, name: { si: "", en: "" }, phone: "+94 81 222 4567" },
    { role: { si: "උත්සව කළමනාකරු", en: "Events Manager" }, name: { si: "සචිනි පෙරේරා මෙනවිය", en: "Ms. Sachini Perera" }, phone: "+94 77 123 4567", whatsapp: "94771234567" }
  ],
  contactEmail: "events@example.lk",

  closing: {
    compliments: { si: "සුබ පැතුම් සහිතව", en: "With best compliments" },
    from: { si: "අධ්‍යක්ෂ මණ්ඩලය", en: "The Board of Directors" }
  },

  // Optional background music: put a royalty-free track in /audio and set its path, e.g. "audio/bgm.mp3".
  music: ""
};
