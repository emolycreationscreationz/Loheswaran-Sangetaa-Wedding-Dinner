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

The envelope is a photo: `assets/images/envelope-portrait.webp` (phones) and
`assets/images/envelope-landscape.webp` (wide screens). The printed seal was removed from both
photos and our own `L & S` wax seal (SVG) sits on top. `js/app.js` (`ENVELOPES`) holds where the
seal and the top flap's seams are in each photo, so the clip shapes line up at any screen size.
If you swap a photo, update those numbers (original image pixels).

Tapping the seal (or anywhere) makes the seams glow, then only the top flap lifts smoothly
(the seal rides up with it), warm golden light pours out of the opening, the embossed roses
glow, and it flashes into the invitation.

- Personalised guest name: add `?to=Name` to the link, e.g. `…/?to=Mr%20%26%20Mrs%20Kumar`.
- Monogram letters: `monogram` in `js/config.js`.
- Music: put an mp3 in `assets/music/` and set `music` in `js/config.js`. It starts when the envelope opens.

## Background & falling flowers

The painted arch/swan scene is a fixed background behind the whole invitation:
`assets/images/bg-portrait.webp` on phones, `assets/images/bg-landscape.webp` on wide screens.
Replace those files to change it. Petals and small blossoms drift down over it after the
envelope opens (turned off automatically for visitors who prefer reduced motion).
Content sections sit on translucent ivory `.panel` cards so text stays readable.

## Deploy

Netlify/Vercel: connect the repo, publish directory `.`, no build command.
