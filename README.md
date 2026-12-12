# THE PYQ DROP — BIT HUB THETA

Official BIT HUB THETA pre-launch promotional microsite — **THE PYQ DROP**.

A ~22-second cinematic reveal for first-year BIT Mesra students, built to send them to
our WhatsApp channel and Instagram page. It is a static site written in HTML, CSS and vanilla JavaScript.
It has no build step, no backend, no environment variables and no third-party requests.

---

## The experience

| # | Scene | Duration | Content |
|---|-------|----------|---------|
| 1 | The Hook | 5.2 s | Camera flies forward through drifting question papers; "HEY, FIRST YEARS." pulls into focus letter by letter → "Looking for your next exam's PYQs?" |
| 2 | The Suspense | 3.8 s | "You're a little early." with a slowly drawn orange time-line |
| 3 | The Promise | 5.0 s | God rays from above, brand mark appears, "But don't worry." → "This upcoming semester, we'll be there for you." |
| 4 | The Grand Reveal | 7.8 s | "NEW SEMESTER." / "NEW BEGINNING." / "ONE PLATFORM." → light pulls in → flash, double shockwave, anamorphic lens flare, logo iris reveal → "YOUR NEXT SEMESTER." **"SORTED."** |
| 5 | Final screen | stays on screen | Logo, headline, two CTAs, sign-off, replay button |

Cinematic letterbox bars frame the film and open up when the final screen arrives. No audio.

- A **Skip** button is always visible during the intro. The **Esc** key also skips.
- **Replay the reveal** restarts the sequence from the final screen.
- A story-style progress bar at the top shows the four segments.
- The timeline pauses while the tab is in the background and resumes where it stopped.
- There is no audio, no countdown and no download button.

## Project structure

```
theta-pyq-drop/
├── index.html              # semantic markup; the final screen is plain HTML
├── style.css               # brand tokens, layout, animation, reduced-motion rules
├── script.js               # timeline engine, word-split reveals, particle canvas, parallax
├── vercel.json             # static hosting headers and caching
├── assets/
│   ├── logo.png            # OFFICIAL logo, the untouched master file
│   ├── logo-mark.png       # display copy of the official logo with its flat backdrop made transparent
│   ├── favicon.png         # 64×64, from the official logo
│   ├── apple-touch-icon.png
│   ├── og-preview.png      # 1200×630 original link preview (archived)
│   ├── og-pyq-v2.png       # 1200×630 current link preview: "Finding PYQs for your next paper? Click here"
│   └── fonts/              # self-hosted Space Grotesk 700, Inter 400/500/600 (SIL OFL)
└── README.md
```

### About `logo-mark.png`
The official logo is supplied on a flat `#0F0F11` backdrop. When the orange lighting sits behind it,
the square edge of that backdrop becomes visible. `logo-mark.png` is the same artwork with only that
flat backdrop turned into transparency (colour-to-alpha against `#0F0F11`). Composited back onto the
brand black, it differs from the original by at most 5/255 per channel at antialiased edges. Nothing
has been redrawn, recoloured or cropped. `logo.png` remains the master file.

## Brand system

| Token | Value | Use |
|-------|-------|-----|
| `--matte-black` | `#0F0F11` | Primary background, sampled from the official logo (brief reference `#111111`) |
| `--ivory` | `#F4ECDF` | Primary type, sampled from the official logo (brief reference `#F3EBDD`) |
| `--orange` | `#ED7B28` | Brand accent (the logo's ember median measures `#EE7928`) |
| `--orange-deep` | `#C65D1E` | Hover and cinematic lighting |
| `--grey` | `#9E9993` | Secondary type |
| `--charcoal` | `#1C1C1C` | Secondary surfaces |

Typography: **Space Grotesk 700** for headlines, **Inter 400 / 500 / 600** for body, secondary text and CTAs.
The fonts are self-hosted, so they load inside Instagram and WhatsApp in-app browsers without
any Google Fonts request, and the page falls back to system fonts if they fail.

## Resilience and accessibility

- **No-JS fallback.** The final message and both links are plain HTML. The intro is enabled only
  when an inline guard adds `.js` to `<html>`. If `script.js` fails to load, the guard reverts to
  the final screen after 4 s. Any runtime error also reveals the final screen.
- **`prefers-reduced-motion`:** opacity-only storytelling. It turns off the particles, parallax, zoom, blur and pulse effects.
- Focus moves to the final headline when it appears. Focus rings are visible, and tap targets are at least 40 px (CTAs are 56 px).
- Safe-area insets, `100dvh` with a JS `--vh` fallback, and no horizontal scroll from 320 px upward.
- External links use `target="_blank" rel="noopener noreferrer"`.

## Local preview

```bash
python3 -m http.server 8080
```

Then open <http://localhost:8080>.

## Deploying on Vercel

1. Sign in at <https://vercel.com> with GitHub and choose **Add New → Project**.
2. Import **`theta-pyq-drop`**. You may need **Adjust GitHub App Permissions** to grant access to the private repo.
3. Settings:
   - Project Name: `theta-pyq-drop`
   - Framework Preset: **Other**
   - Root Directory: `./`
   - Build Command: *(leave empty / override to empty)*
   - Output Directory: `./` *(or leave empty)*
   - Environment Variables: none
4. Click **Deploy**.
5. Production branch: **Settings → Git → Production Branch**. Set it to the branch you merge into
   (usually `main`). Every push to that branch then deploys automatically.
6. Domain: if `theta-pyq-drop.vercel.app` is taken, go to **Settings → Domains** and add one of
   `unlocktheta.vercel.app`, `theta-nextsem.vercel.app` or `thepyqdrop.vercel.app`.
7. **Deployment Protection:** under **Settings → Deployment Protection**, make sure *Vercel Authentication*
   does not apply to production, so students can open the link without logging in.

### If the final domain is not `theta-pyq-drop.vercel.app`
Open Graph images must use an absolute URL. Replace the domain in the five `og:` and `twitter:`
URL tags at the top of `index.html`:

```bash
sed -i 's#https://theta-pyq-drop.vercel.app#https://YOUR-DOMAIN.vercel.app#g' index.html
```

Commit, push, then refresh WhatsApp's cached preview by sharing the link with a new query string
such as `?v=2`. Meta's [Sharing Debugger](https://developers.facebook.com/tools/debug/) can re-scrape the preview.

## Confidentiality checklist

This site contains no launch date, countdown, platform URL, dashboard, screenshots or download links,
and it makes no claim that resources are available today. Keep it that way when you edit the copy.

---

Built by students. For students.
**BIT HUB THETA — Coming Soon.**
