# Mizu — profile site 🌊

Playful, cheerful & professional personal profile with an AMV scroll-expand hero,
AMV-synced star + profile choreography, and **live Discord** (avatar / status / Spotify)
via the free [Lanyard](https://github.com/Phineas/lanyard) API.

Stack: plain **HTML + CSS + GSAP** (no build step). Just static files.

## Files
```
index.html      structure
styles.css      rose/gold theme, glass UI, dark-mode aware
app.js          scroll-expand + star/profile choreography + Lanyard
assets/amv.mp4  background AMV
assets/poster.jpg  video poster (paused frame)
assets/avatar.png  Discord avatar fallback
```

## How the intro works
1. Page loads → AMV sits small & **paused** in the center.
2. Scroll → the video frame **expands** to fill the screen.
3. When fully expanded → the AMV **plays** from 0:00.
4. At **0.3s** → a gold star is **thrown spinning** upward.
5. At **1.0s** → the profile card **expands with a little shake**, page unlocks.

Respects `prefers-reduced-motion` (shows everything instantly, no lock).

## Live Discord (already wired)
Uses Discord ID `1236945663418437776`. Stays live as long as you remain in the
**Lanyard Discord server** (https://discord.gg/lanyard). Avatar, online status and
"listening on Spotify" update automatically.

## Deploy to GitHub Pages
1. Create a repo (e.g. `Mizu-ID/mizu`) and push these files to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Mizu profile site"
   git branch -M main
   git remote add origin https://github.com/Mizu-ID/<repo>.git
   git push -u origin main
   ```
2. On GitHub → **Settings → Pages** → Source: `Deploy from a branch` →
   Branch: `main` / `/ (root)` → **Save**.
3. Your site goes live at `https://mizu-id.github.io/<repo>/` in ~1 min.

> For a clean URL `https://mizu-id.github.io/` name the repo exactly `Mizu-ID.github.io`.

Everything is static — no server, keys, or build needed.
