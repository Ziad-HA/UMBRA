# UMBRA

Streetwear site with a scroll-scrubbed hero (GSAP ScrollTrigger + canvas frame sequence).

## Run

```bash
npm install
npm run dev
```

The hero shows a placeholder until real frames exist in `public/frames`.

## Add the Higgsfield hero video

1. Download the hero MP4 from Higgsfield (Assets).
2. Put it next to this README as `hero.mp4`.
3. Needs `ffmpeg`. Run:

```bash
bash scripts/extract-frames.sh hero.mp4
```

This writes two sets: `public/frames` (desktop, 1440 px) and `public/frames-m` (phones, 810 px, half the frames), each with a `manifest.json`. Defaults: 20 fps, quality 72. The page unlocks after the first 24 frames and streams the rest in the background.

## Where to edit

- `src/styles.css` — colours and type tokens at the top (`--accent` is the single accent colour)
- `src/Hero.jsx` — hero captions and scroll length (`end: '+=480%'`)
- `src/Sections.jsx` — products (placeholder names and prices), manifesto, lookbook
- `public/frames` — the video frames

## Build

```bash
npm run build
```

## Things to edit before launch

- `src/config.js`: Instagram and TikTok handles, WhatsApp number (optional), and the Drop countdown date. Currently the handles are `nobi.builds` and the date is a placeholder.
- `src/Sections.jsx`: product names, prices and sizes (`PRODUCTS`). Product photos are still silhouettes.
- `.env`: set `VITE_SITE_URL` to your live URL so share previews (`og.png`) use an absolute link.
- Ambient sound is generated in the browser and is off until the visitor taps the button.
