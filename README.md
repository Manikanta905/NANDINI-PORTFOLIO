# Boddu Nandhini — Portfolio

A premium futuristic portfolio built with **pure HTML5, CSS3, and vanilla JavaScript**.
No frameworks, no build step, no 3D libraries — all 3D effects are CSS `perspective`
transforms and a lightweight canvas particle system.

## Features

- Deep navy glassmorphism theme with cyan/violet neon accents
- Floating glass navbar with scroll-spy, 3D hover tilt, mobile hamburger menu
- Immersive hero with mouse-controlled 3D profile stage, orbit rings,
  floating tech chips, animated circuit SVG, particle canvas
- 3D tilt cards for About, Skills, Projects, Certifications, Achievements
- Animated education & experience timelines
- Pure-CSS project illustrations (accident detection car/sensor waves,
  water tank with animated level/pump/sensor)
- CSS trophy for the Ignite 2026 achievement
- Contact form with client-side validation and mailto fallback
- Scroll-reveal animations, parallax glows, typing-style chip entrance
- `prefers-reduced-motion` support and responsive layout

## Run locally

Any static server works:

```bash
# Python
python -m http.server 8000

# or Node
npx serve .
```

Then open http://localhost:8000

## Deploy

Drag the folder onto [Netlify Drop](https://app.netlify.com/drop) or push to
GitHub and enable **GitHub Pages** (Settings → Pages → deploy from branch).

## Before going live

1. Add `assets/profile.png` — your real photo (the hero falls back to a
   placeholder automatically until then).
2. Add `assets/resume.pdf` — linked by the "Download Resume" button.
3. Optional: wire the contact form to a real endpoint (Formspree, EmailJS,
   etc.) by setting `FORM_ENDPOINT` at the top of the form section in
   `script.js`.
