# Aiez motion lab

The portfolio of Muhammad Aiez ([MuhammadAiez](https://github.com/MuhammadAiez)). Type a product's name and the page becomes a 24 second launch film starring it, followed by finished films and ten 3D pieces you can touch.

Plain HTML, CSS and JavaScript with no build step.

## What's here

| Path | What it is |
| --- | --- |
| `index.html` | The site: film, 3D pieces, breakdown slider, timing demo, process, prices, brief form. The contact email, prices and terms are in this file |
| `film.js` | The film engine: one Canvas 2D function that draws any moment, plus the score |
| `lab.js` | The ten 3D pieces, in one list |
| `films/` | Finished films, wide and tall, each with its poster. Add one line to `FILMS` in `index.html` for each |
| `media/` | Recordings shown before a piece loads, or where 3D can't run, plus the share picture |
| `work/` | Ten earlier samples, one self-contained page each |
| `vendor/three.min.js` | three.js r160 (MIT) |
| `scripts/check.mjs` | Checks that every listed piece exists and no real brand names slipped in. Runs on each push |

## Send someone their own version

The address carries the piece, the colours (0 Signal, 1 Lagoon, 2 Citrus, 3 Velvet) and the name, up to 16 letters, with `-` for a space:

- Film: `/#app-0-Name`, or `web`, `box`, `game` in place of `app`
- 3D piece: `/#keys-0-Name`, or `foil`, `can`, `card`, `scent`, `sound`, `silk`, `clock`, `toys`, `street`

Older links such as `/?w=tallyfold` still open that sample.

## Run it locally

```bash
python3 -m http.server 8080
```

## License

The site code is MIT licensed, © 2026 MuhammadAiez. The samples and media are portfolio pieces, © 2026 MuhammadAiez, all rights reserved. All brands in the samples are invented. three.js is MIT licensed by its authors.
