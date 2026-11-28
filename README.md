# Royal Grand Opening Invitation (සිංහල + English)

A digital grand-opening invitation for a hotel. It opens with an animated gatefold:
1. The gold satin bow unties.
2. The ribbon slides away.
3. Light leaks through the seam.
4. The doors swing open in 3D with a burst of gold foil.

The invitation card appears behind the doors, followed by the full invitation page.

All hotel details, names and phone numbers are **sample/fictional data** (Swarna Mandapa Grand Hotel & Spa, Kandy).

## Run it
- **Quick look:** double-click `index.html`. It works straight from disk, with no build step.
- **Local server (recommended for testing on a phone):** run `npx serve .` or `python -m http.server 5500`, then open the printed URL.
- An internet connection is needed for Google Fonts, GSAP from cdnjs, and the map.

## Personalised links (one per guest)
| URL | Effect |
|---|---|
| `index.html?to=Mr.%20Kasun%20Perera` | Guest name on the cover, the card, the letter, and pre-filled in RSVP |
| `&seats=2` | Shows "ආසන 2 ක් වෙන් කර ඇත · Admits 2" and caps the guest count |
| `?skip=1` | Skips the opening animation |

## Reuse for another client
- **Text and data:** edit only `js/config.js`. It holds every bilingual string, the date and time (with the `+05:30` offset), the auspicious time (නැකත), programme, guests, hotel highlights, venue coordinates, RSVP WhatsApp number and email, and contacts.
- **Background music:** put a royalty-free track in `audio/` and set `music: "audio/bgm.mp3"`. The ribbon, drum and bell sounds are synthesised, so they need no files.
- **Images:**
  - `images/img1.jpg` is the closed gatefold cover. If you replace it, update `--seam` (seam x position, 0–1) and `--my` (bow y position, 0–1) at the top of `css/style.css`.
  - `images/img2.jpg` is the inner card. Its text column sits in its left frame.
- **Image quality:** the current images are small (736px and 469px wide). Versions of 1500px or more will look much sharper on phones.

## Publishing
Upload the whole folder to any static host (Netlify Drop, GitHub Pages, Vercel, cPanel), then share the link on WhatsApp.

After hosting, change `og:image` in `index.html` to an **absolute** URL (for example `https://your-domain.lk/images/img2.jpg`) so WhatsApp shows a rich preview.

## Files
```
index.html        page shell, cover markup (doors, ribbon, SVG bow), hero card
css/style.css     black & gold theme, 3D gatefold, all sections, responsive
js/config.js      ← all invitation data
js/render.js      builds the cover, card and sections from config; icons and ornaments
js/opening.js     GSAP timeline: untie → seam light → doors → reveal; replay
js/main.js        countdown, Google/Apple calendar, RSVP (WhatsApp/email), share, reveals
js/particles.js   gold dust and celebration bursts (canvas)
js/audio.js       synthesised Magul Bera drum, temple bells, ribbon swoosh
```
