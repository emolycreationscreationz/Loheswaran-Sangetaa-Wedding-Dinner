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

Full-screen cocoa envelope with embossed roses and an ivory wax seal (`L & S`).
Tapping the seal (or anywhere) makes the seams glow, then only the top flap lifts smoothly
(the seal rides up with it), warm golden light pours out of the opening, the roses turn gold,
and it flashes into the invitation.

- Personalised guest name: add `?to=Name` to the link, e.g. `…/?to=Mr%20%26%20Mrs%20Kumar`.
- Monogram letters: `monogram` in `js/config.js`.
- Music: put an mp3 in `assets/music/` and set `music` in `js/config.js`. It starts when the envelope opens.

## Deploy

Netlify/Vercel: connect the repo, publish directory `.`, no build command.
