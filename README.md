# 🎂 Gurnoor's Birthday Website

A surprise birthday website for **GURNOOR** — the best sister ever.

## How it works
- A full‑screen **countdown timer** is shown first. Until the timer ends, **no other content is visible**.
- The timer auto‑targets **14 August** (midnight, local time). If that date has already passed this year, it targets 14 August of next year.
- The moment the timer hits zero, the page **automatically** hides the timer and reveals the birthday celebration: a "Happy Birthday Gurnoor" message, confetti, floating balloons, a heartfelt note, a photo gallery, and a playable "Happy Birthday" song (synthesized in‑browser, no audio files needed).

## Run it
Just open `index.html` in any modern browser (double‑click it, or run a local server):
```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Add photos
Drop your pictures into this folder named `photo1.jpg`, `photo2.jpg`, `photo3.jpg`, `photo4.jpg`.
If a file is missing, the slot shows a cute placeholder instead — so it never breaks.

## Customize
Open `index.html` and edit the values near the top of the `<script>`:
- `NAME` — the birthday person's name (also shown big on the reveal screen).
- `getTarget()` — change the month/day or the unlock time (currently 14 August, 00:00 local).

## Quick test of the birthday screen
To preview the celebration without waiting, temporarily change `getTarget()` to return a date a few seconds in the future, e.g.:
```js
return new Date(Date.now() + 5000); // reveals in 5 seconds
```
Remember to change it back to the real 14 August target before sharing!
