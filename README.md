# 🎂 Gurnoor's Birthday Celebration • 24-Hour Surprise Vault 🎉

A cool, fun, and interactive surprise birthday website for **GURNOOR** — the best sister ever!

## ✨ How the 1-Day (24-Hour) Timer Works
- **Runs for a single day**: When visited for the first time, the website starts a **24-hour (1-day) countdown timer** and displays a live **Single-Day Progress Bar**.
- **Stays unlocked forever**: The moment the timer hits zero (or is unlocked via Demo mode), the website automatically reveals the celebratory birthday screen and saves the unlocked state in your browser (`localStorage`). **After that, it permanently stays unlocked** — any future visits will take you straight to the birthday celebration without ever locking again!

---

## 🚀 Cool & Fun Interactive Features

### ⏳ On the Countdown Screen (While Waiting)
- **🎁 Classified Surprise Vault Theme**: Space-neon aesthetic with glassmorphic cards and floating twinkling stars.
- **🎈 "Pop the Waiting Balloons" Mini-Game**: Colorful balloons drift up across the screen while waiting — click/tap to pop them and raise your high score (`Balloons Popped: X`)!
- **✨ Sister Fact / Compliment Generator**: Click `✨ Sister Fact Generator` to open a pop-up modal featuring sweet and funny facts about Gurnoor.
- **⚡ Instant Reveal (Demo Mode)**: Want to test or skip the wait? Click `⚡ Instant Reveal (Demo Mode)` to unlock the birthday screen immediately!
- **✨ Interactive Sparkles**: Click anywhere on the background to launch floating sparkle explosions!

### 🎂 On the Unlocked Birthday Celebration Screen
- **🕯️ Interactive Cake with Blowable Candles**: 
  - Features a custom SVG birthday cake with 3 flickering candle flames.
  - Click **`💨 Blow Out Candles! 🕯️`** (or click directly on the candle flames!) to extinguish them with smoke wisps, a whoosh sound effect, a massive confetti burst, and a special **"WISH GRANTED!"** banner!
  - Click **`🔥 Relight Candles`** anytime to blow them out again!
- **📸 Sister Memories Polaroid Gallery**:
  - 4 tilted Polaroid frames with masking tape, hover zoom animations, and custom captions (`#1 Queen of Cool 👑`, `#2 Best Sister Ever 💕`, etc.).
  - Click any Polaroid to zoom in with the interactive Lightbox Modal!
  - Gracefully displays illustrated placeholder badges if photo files are missing — never looks broken.
- **🎁 Interactive Surprise Gift Boxes**:
  - Click the 3 gift boxes (**VIP Sister Award**, **Birthday Coupon Book**, and **Secret Sister Note**) to unwrap your special birthday bonuses!
- **🎛️ Party Soundboard & Controls**:
  - **`🎵 Play Birthday Song`**: Plays a rich, multi-voice synthesized "Happy Birthday" melody with chord harmony and an animated equalizer (no external audio files needed!).
  - **`📯 Party Horn Blast!`**: Plays a festive horn blast with screen-shake!
  - **`🎉 Confetti Cannon`**: Launches over 200 vibrant confetti pieces!
  - **`🎈 Balloon Storm`**: Releases a swarm of 25 colorful balloons!
  - **`🔄 Relock 24h Timer (Demo)`**: Resets the 1-day timer back to countdown mode so you can test or show it to someone else!

---

## 🛠️ How to Run
Simply open `index.html` in any modern web browser, or run a local server:
```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

---

## 📷 Add Your Photos
Drop your pictures into the website directory and name them:
- `photo1.jpg`
- `photo2.jpg`
- `photo3.jpg`
- `photo4.jpg`

If any file is missing, the frame automatically shows a cute illustrated placeholder card.

---

## ⚙️ Customize or Reset
- **Birthday Name**: Edit `const NAME = "GURNOOR";` near the top of the `<script>` tag in `index.html`.
- **Resetting the Timer**: To relock the 1-day countdown and test the waiting screen again, either click the **`🔄 Relock 24h Timer (Demo)`** button on the party control board, or run `localStorage.clear()` in your browser's developer console.
