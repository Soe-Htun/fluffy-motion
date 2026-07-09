# Fluffy HUGS Motion Clone

Next.js/React recreation of the Fluffy HUGS landing experience from the frontend assessment.

## What it does

- Full-screen preloader
- Five-slide story deck: animals, gather, project, brand, network
- Fixed social links and a "view collection" CTA
- Wheel and keyboard navigation between slides
- GSAP + Lenis motion with SCSS Modules and TypeScript
- Desktop keeps the original fluid full-screen layout; mobile shows that same composition scaled down (see below)

## Responsive scaling

The `About` scenes are hand-placed absolute layouts. Every in-scene length uses
container units (`cqw`/`cqh`/`cqmax`) resolved against a wrapper, `.stage`, which
runs in two modes:

- **Desktop** — `.stage` fills the viewport, so the container units resolve to the
  viewport itself. The scenes behave fluidly and fill any width, exactly like the
  original desktop layout (no scaling, no letterboxing).
- **Mobile / tablet (`≤1024px`)** — `.stage` becomes a fixed `1440×1046` design
  canvas scaled as one rigid unit, so the container units resolve against that
  canvas. The full desktop composition is preserved and simply shrunk to fit,
  instead of the fluid layout squishing on narrow screens.

Notes:

- The mobile scale factor is computed in `About.tsx` (`stageScale`) from
  `STAGE_W`/`STAGE_H`, which **must** match `.stage`'s canvas `width`/`height`.
- It uses **contain** (`Math.min` — the whole composition stays visible). Swap to
  `Math.max` for **cover** (fills the screen, crops the overflow axis).
- `vw`/`vh` in `About.module.scss` is intentional only on `.about` (the
  full-viewport section); everything inside the stage uses container units.

## Setup

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

No environment variables are required.

## Deployment

Netlify auto-detects Next.js. Connect the repo, or run:

```bash
netlify deploy --build
```

Live URL: https://fluffymotionclone.netlify.app

