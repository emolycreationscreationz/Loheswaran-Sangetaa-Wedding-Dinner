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

Vintage floral wallpaper (`assets/images/family-floral.webp`) across the whole section on every
screen (tiled at natural size on phones, cover on wide screens) with a warm sepia vignette.
Both families sit together on one parchment panel with a gilded double frame, gold corners and
a crown: stacked on phones, side by side with the L & S crest between them on desktop.
Text comes from `js/config.js` (`groomParents`, `brideParents`, `groomAddress`, `brideAddress`,
`familyTitle`). Sections fade up as they scroll into view (`data-reveal`).

## Wedding Dinner page: scratch date + venue

The arch page shows "Wedding Dinner" and the names, then a "Save the Date" card: guests rub gold
scratch-off foils to reveal the day, month, year and time (keyboard: focus a foil and press Enter).
When all are revealed the full date appears with a shower of petals. Values come from
`js/config.js` (`day`, `year`, `time`, `dateISO` for the month).

Footer: "Made by EmolyCreations".

Venue card: name + note from config, with **Google Maps**, **Waze** and **Save to Calendar** buttons.
They search for `mapQuery`; paste exact share links into `mapsUrl` / `wazeUrl` to pin the exact spot.

## Vintage gold page frame

Every page after the envelope (marked `data-gframe` in `index.html`) gets an ornate embossed gold
frame: filigree rose corners, a lace edge with beading, and a centre crest top and bottom. Added by
`js/app.js`; artwork is the `gfCorner` / `gfCrest` symbols in `index.html`; size via `--k` in CSS.
Add `data-gframe` to any new section to give it the frame.

## Loading speed

The envelope appears instantly as a tiny blurred preview (inlined in `css/style.css`), then the
photo loads: phones/laptops get `envelope-velvet-*-sm.webp`, upright tablets and very large screens
the full-size files. Images for the inner pages are only fetched once the envelope photo has loaded
(or the seal is tapped), so they don't slow the first screen. If you replace an envelope photo,
regenerate the `-sm` version too.

## Updating images (important)

`assets/*` is cached by browsers for 7 days (see `netlify.toml`). When you replace an image,
give it a **new file name** (and update the reference), otherwise visitors may keep seeing
the old one. After changing CSS/JS, bump the `?v=` number on their links in `index.html`.

## Deploy

Netlify/Vercel: connect the repo, publish directory `.`, no build command.
