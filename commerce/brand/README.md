# The SiteBuildUp icon

One mark, in the sizes the web actually asks for, cut from the selected original.

**The mark:** three rounded blocks stepping up to the right, with a coral chevron on
the tallest — a build rising, which is what the name says. It is deliberately dumb at
small sizes: no letters, no thin strokes, nothing that turns to mush at 16px.

**The colours**, sampled from the file rather than guessed:

| Use | Hex | Where it came from |
| --- | --- | --- |
| Background | `#221D59` | the indigo field, mid-gradient |
| Background, deep | `#130833` | the bottom of the gradient |
| Mark | `#F4F2EE` | the off-white blocks |
| Accent | `#F77260` | the coral chevron |

## The files

| File | Size | What it is for |
| --- | --- | --- |
| `sitebuildup-icon.png` | 1600×1600 | **The master.** Do not ship this to a page; keep it as the source for every cut below |
| `favicon.ico` | 48, 32, 16 | The browser tab, and the one a Windows machine uses |
| `icon-16.png` / `icon-32.png` | 16, 32 | Tab icons where PNG is preferred over `.ico` |
| `icon-180.png` | 180 | iOS home screen (`apple-touch-icon`) |
| `icon-192.png` | 192 | Android home screen, web app manifest |
| `icon-512.png` | 512 | Splash screens, app stores, manifest |
| `icon-maskable-512.png` | 512 | Android "maskable": the mark is pulled in to 80% so a circle or squircle crop cannot clip it |

The small sizes were cropped tighter than the master — the master has generous
padding for a hero placement, which is wrong for a tab. That is why the 16 and 32
pixel versions look bolder than the 512.

## Where each one goes

**On sitebuildup.co.uk (Next.js, app router)** — three files, no config:

```
app/icon.png          ← icon-512.png   (the tab; Next generates the <link> tags)
app/apple-icon.png    ← icon-180.png   (iOS home screen)
public/favicon.ico    ← favicon.ico    (legacy browsers, and /favicon.ico by habit)
```

and in `app/manifest.ts` (or `public/manifest.webmanifest`):

```json
{ "icons": [
  { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
  { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" },
  { "src": "/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
] }
```

**Google Business Profile** — the logo upload wants a square image, **720×720**
recommended (250×250 minimum, under 5 MB). Use `icon-512.png` scaled up, not the
master: it is already square and centred, which is the part that usually goes wrong.

**Social avatars** (LinkedIn, X, Facebook, Instagram, YouTube) — every one of them
crops to a circle. Use `icon-maskable-512.png`: the extra margin is exactly what
stops the chevron being sliced off.

**Email signature, invoices, a slide deck** — `icon-180.png`, next to the name.

**Anything printed** — the master, at whatever size the printer asks for.

## Regenerating the sizes

From this directory, with ImageMagick:

```bash
M=sitebuildup-icon.png
convert "$M" -crop 1120x1120+240+440 +repage -resize 1024x1024 -background "#221D59" /tmp/square.png
for s in 512 192 180 32 16; do convert /tmp/square.png -filter Lanczos -resize ${s}x${s} -strip icon-${s}.png; done
convert /tmp/square.png -filter Lanczos -resize 80% -background "#221D59" -gravity center -extent 512x512 -strip icon-maskable-512.png
convert /tmp/square.png -define icon:auto-resize=48,32,16 favicon.ico
```

The `-crop` is the interesting line: it takes the square around the mark rather than
the whole frame, because the frame was drawn for a hero image and a tab icon wants the
mark filling it.

## The one rule

Do not add text to it. A favicon is 16 pixels; anything with a letter in it becomes a
smudge. The name goes next to the icon, never inside it.
