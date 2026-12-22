# Aiez · motion lab

The portfolio site of Muhammad Aiez ([MuhammadAiez](https://github.com/MuhammadAiez)): motion graphics, launch films and WebGL hero sections, written in code. Every sample runs live in the browser.

It is plain HTML, CSS and JavaScript with no build step, so any static host can serve it.

## What's here

| Path | What it is |
| --- | --- |
| `index.html`, `styles.css`, `main.js` | The site: hero, work grid with hover previews and a full-screen player, packages, process, brief form |
| `config.js` | Your contact settings (email, links). Edit this, nothing else, to change contact details |
| `work/` | The 10 live samples, one self-contained HTML file each |
| `scripts/check.mjs` | Checks every listed piece exists and that no real brand names slipped in. CI runs it on each push |

## Run it locally

```bash
npx serve .
# or
python3 -m http.server 8080
```

## Share one piece

Add `?w=` and the piece's file name to the site address to open it straight in the player, for example `?w=orvo` for the 3D product hero or `?w=tallyfold` for the SaaS film. Handy in outreach messages: send each prospect the piece closest to their product.

## Put it live

**GitHub Pages (free, needs the repo public):** Settings → Pages → Source: Deploy from a branch → `main`, folder `/ (root)`. Because this repo is named `muhammadaiez.github.io`, the site appears at `https://muhammadaiez.github.io`.

**Vercel or Netlify (works with a private repo):** import the repo, framework preset "Other", no build command, output directory `.`.

## Add a piece

1. Save the piece as `work/<name>.html` (one self-contained page).
2. Add a line for it to the `work` list at the top of `main.js`.
3. Run `node scripts/check.mjs`.

## License

The site code is MIT licensed, © 2026 MuhammadAiez. The animation samples in `work/` are portfolio pieces, © 2026 MuhammadAiez, all rights reserved. All brands in the samples are invented.
