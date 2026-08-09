# 🎂 Gurnoor's Birthday • Surprise Vault (Production) 🎉

A production-ready, interactive surprise birthday website for **GURNOOR** — the best sister ever.

**🗓️ The vault unlocks on her birthday: `14 August 2026` (midnight, visitor's local time) — and stays open forever.**

---

## ✨ How the Countdown Works (real date, no fake timers)

- Every visitor sees a live countdown: **Days • Hours • Minutes • Seconds** until **14 August 2026, 00:00** in their own time zone, plus a progress bar for the wait.
- The moment the clock hits midnight on her birthday (or any time after), the site **automatically reveals** the full birthday celebration with confetti + sound.
- The unlocked state is saved in the browser (`localStorage`), so **future visits go straight to the celebration — it never locks again**.

---

## 🔐 Secret Owner Controls (hidden from the UI)

The demo buttons were removed for production — but you still have full control via URL params:

| Link / Action | What it does |
|---|---|
| Press `Ctrl + G` (or type `"ctrl+g"`) | Instantly unlocks the site preview so you can see what it looks like! |
| `yoursite.com/?preview` | Instantly reveals the birthday screen **without permanently unlocking** your browser — perfect for testing. |
| `yoursite.com/?relock` | Clears the unlock and sends you back to the countdown screen. |

> Share the **plain link** (no params) with Gurnoor. 😉

---

## 🚀 Features

### ⏳ Countdown Screen (until 14 August)
- 🎁 Classified Surprise Vault theme — space-neon gradient, glassmorphic cards, twinkling stars
- 🎈 **Pop the Waiting Balloons** mini-game with live score badge
- ✨ **Sister Fact Generator** popup with verified Gurnoor facts
- ✨ Click-anywhere sparkle fireworks

### 🎂 Birthday Celebration Screen (from 14 August)
- 🕯️ **Interactive SVG cake** — blow out the candles (button or click the flames) for smoke wisps, a whoosh sound, a confetti burst and a **WISH GRANTED!** banner; relight anytime
- 💌 Heartfelt birthday message card
- 📸 **Polaroid memories gallery** — 4 tilted frames with tape, hover zoom and a lightbox; cute illustrated placeholder shows automatically if a photo file is missing
- 🎁 **3 unwrap-able gift cards** — VIP Sister Award 🏆, Birthday Coupon Book 🎟️, Secret Sister Note 💌
- 🎛️ **Party soundboard** — synthesized Happy Birthday melody with equalizer, party horn (with screen shake), confetti cannon (200+ pieces), balloon storm — all sounds generated in-browser via Web Audio, no audio files needed

### 🛠️ Production quality
- Clean split: `index.html` + `css/styles.css` + `js/app.js` (no inline scripts)
- SEO + social sharing: Open Graph / Twitter cards, meta description, favicon
- Accessibility: semantic landmarks, keyboard-operable gallery/gifts/modals, focus management, `prefers-reduced-motion` support
- Performance: deferred script, lazy-loaded images, animations paused when the tab is hidden, lighter effects on small screens
- Custom `404.html` for GitHub Pages, `robots.txt`, `.nojekyll`

---

## 📷 Add Your Photos

Drop pictures into the website root (or repo) named:

- `photo1.jpg` • `photo2.jpg` • `photo3.jpg` • `photo4.jpg`

If a file is missing, the frame shows a cute placeholder card instead — it never looks broken.

---

## 🚢 Deploy (GitHub Pages)

1. Push this branch and merge it into `main`.
2. On GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, branch **`main`**, folder **`/ (root)`**, Save.
3. Your site goes live at `https://<username>.github.io/Gurnoor-birthday/` within a minute or two.

### Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

---

## ⚙️ Customize

Everything important lives in the CONFIG block at the top of `js/app.js`:

```js
var NAME = 'GURNOOR';
var BIRTHDAY = new Date(2026, 7, 14, 0, 0, 0);      // 14 Aug 2026 (month is 0-indexed)
var COUNTDOWN_START = new Date(2026, 7, 8, 0, 0, 0); // when the countdown campaign starts
```

Message text, gift contents and captions are plain HTML in `index.html`.
