# Loheswaran & Sangetaa · Wedding Reception

Digital invitation, royal vintage florals. Static site (HTML/CSS/JS), no build step.

## Files

```
index.html     page structure + SVG artwork (embossed roses, wax seal, bouquets, arch)
css/style.css  design & colours (variables at the top)
js/config.js   ⭐ ALL TEXT & SETTINGS — edit this file
js/app.js      envelope opening sequence, music
```

## Envelope opening

The envelope is a photo: `assets/images/envelope-velvet-portrait.webp` (phones) and
`assets/images/envelope-velvet-landscape.webp` (wide screens). The printed seal was removed from both
photos and our own `L & S` wax seal (SVG) sits on top. `js/app.js` (`ENVELOPES`) holds where the
seal, the top flap's tip/edges and the gold cords are in each photo, so everything lines up at
any screen size. If you swap a photo, update those numbers (original image pixels).

Sequence: a slow sheen glides over the velvet while waiting → tap the seal (or anywhere): the
seal glows and a line of light runs along the gold cords → only the top flap lifts smoothly with
the seal riding on it, revealing the vintage arch painting inside (sepia, candle-lit, grain) with
gold dust drifting up → the envelope falls away as if you move through the opening, straight into
the couple photo, which is the first page.

## "We said YES" page

First page after the envelope: `assets/images/couple-yes.webp` with a vintage treatment (sepia,
vignette, warm light leak, flickering film grain, dust). The same art is shown inside the envelope,
so opening hands over seamlessly. Phones: full-screen. Wide screens: shown as a framed print over
the softened arch painting. Scroll down for the family introduction.

## Family introduction

"With blessings of our beloved family": burgundy damask wall with an aged parchment card,
gilded double frame, painted roses and an L & S crest. Names, parents and addresses come from
`js/config.js` (`groomParents`, `brideParents`, `groomAddress`, `brideAddress`, `familyTitle`).
Sections fade up as they scroll into view (`data-reveal`).

- Personalised guest name: add `?to=Name` to the link, e.g. `…/?to=Mr%20%26%20Mrs%20Kumar`.
- Monogram letters: `monogram` in `js/config.js`.
- Music: put an mp3 in `assets/music/` and set `music` in `js/config.js`. It starts when the envelope opens.

## Background & falling flowers

The painted arch/swan scene is a fixed background behind the whole invitation:
`assets/images/bg-portrait.webp` on phones, `assets/images/bg-landscape.webp` on wide screens.
Replace those files to change it. Petals and small blossoms drift down over it after the
envelope opens (turned off automatically for visitors who prefer reduced motion).
Content sections sit on translucent ivory `.panel` cards so text stays readable.

## Updating images (important)

`assets/*` is cached by browsers for 7 days (see `netlify.toml`). When you replace an image,
give it a **new file name** (and update the reference), otherwise visitors may keep seeing
the old one. After changing CSS/JS, bump the `?v=` number on their links in `index.html`.

## Deploy

Netlify/Vercel: connect the repo, publish directory `.`, no build command.
