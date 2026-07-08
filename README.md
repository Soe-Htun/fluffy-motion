# Fluffy HUGS Motion Clone

Next.js/React recreation of the Fluffy HUGS landing experience from the frontend assessment.

## What it does

- Full-screen preloader
- Six-slide story deck: animals, gather, project, brand, network, hero
- Fixed social links and a "view collection" CTA
- Wheel and keyboard navigation between slides
- GSAP + Lenis motion with SCSS Modules and TypeScript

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

