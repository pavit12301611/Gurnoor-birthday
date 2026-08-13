# 🎂 Gurnoor's Birthday Party

A handmade, multi-room birthday website for **GURNOOR** — the best sister ever.

No countdown. No waiting. The party is open.

---

## 🚪 Rooms

Tap a door on the home page, use the top nav (desktop) or the bottom dock (phone), or hit **Start the Full Tour**.

| Room | What’s inside |
|---|---|
| 🎂 **Cake** | Blow out three candles (or click the cake). Relight anytime. |
| 💌 **Letter** | A birthday note from her biggest fan. |
| 📸 **Memories** | Polaroids of the Vogue look, Golden Temple, snow day, red-coat icon. Tap to zoom. |
| 🎁 **Gifts** | Four unwrap-able cards — award, coupons, secret note, superpower. |
| 👑 **Quiz** | Five questions. The answer is almost always Gurnoor. |
| 🎮 **Arcade** | Balloon pop with a high score + a memory-match game. |
| 🎉 **Party** | Birthday song, party horn, confetti cannon, balloon storm, spin-the-wheel fortunes. |

Visit all **7 rooms** to unlock the secret vault (the counter in the nav tracks it).

---

## ✨ Extra buttons

- **Start the Full Tour** — walks cake → letter → memories → gifts → quiz → arcade → party
- **Confetti, Immediately** — because obviously
- **Next / Back** on every room
- **Spin the birthday wheel** — hug, boba, movie night, win-any-argument, etc.

Sounds are synthesized in the browser. No audio files needed.

---

## 🚀 Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## 🚢 Deploy (GitHub Pages)

1. Push and merge into `main`.
2. GitHub → **Settings → Pages → Deploy from a branch** → `main` / `(root)`.
3. Live at `https://<username>.github.io/Gurnoor-birthday/`

Rooms use hash URLs (`#cake`, `#letter`, …) so they work on static hosting.

---

## 📷 Photos

The gallery uses the photos already in the repo:

- Vogue / floral lehenga
- Golden Temple
- Snow day
- Red coat mirror selfie
