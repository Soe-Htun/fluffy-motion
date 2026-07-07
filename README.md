# Fluffy Friends - UI Animation Challenge

Single-page animation clone for the Rezerv Frontend Engineering Assessment, Part 1.
It follows the feel of `nft.fluffyhugs.io` without copying the original NFT artwork:
custom CSS/SVG characters, a horizontal hero scene, and a gallery-style collection.

**Stack:** Next.js 15, React 19, TypeScript, SCSS Modules, GSAP + ScrollTrigger, Lenis

## Setup

```bash
npm install
npm run dev
npm run build
```

No environment variables are required.

## Implemented Scope

This is one page with the recommended three-section set:

| Section | Motion / Interaction |
| --- | --- |
| Preloader | Full-screen load state with animated art, then a curtain-style exit. |
| Hero | Entrance reveal, oversized horizontal scene, two-finger trackpad / wheel panning, floating characters, hoverable social icons and collection CTA. |
| Collection | Scroll-triggered gallery reveal, sticky title, left filter rail, hover states on large portrait tiles. |

The CTA links only move within the same page. There is no routing, backend, wallet
connection, or real NFT data, per the assessment scope.

## Requirement Coverage

- **On load:** `Preloader` runs first; the hero reveal is gated until the preloader exits.
- **On scroll:** `ScrollTrigger.batch` reveals gallery tiles as they enter the viewport.
- **On hover:** social buttons, the collection CTA, top button, rail buttons, and gallery tiles respond to pointer hover/focus.
- **On resize:** SCSS breakpoints adjust the hero panorama, gallery columns, fixed rail, and CTA sizes for desktop, tablet, and mobile.
- **Performance:** animated properties are limited to `transform` and `opacity`; wheel panning uses a single GSAP tween with overwrite; Lenis and ScrollTrigger share GSAP's ticker.

## Code Structure

```text
app/
  layout.tsx       Root layout, metadata, SmoothScroll wrapper
  page.tsx         Preloader -> Hero -> Collection
animations/
  preloader.ts     Load timeline
  hero.ts          Entrance reveal helper
  collection.ts    ScrollTrigger gallery reveal
components/
  sections/
    Preloader/
    Hero/
    Collection/
  shared/
    Character/     Inline SVG character primitive
    SmoothScroll/  Lenis bootstrap
  ui/
    Icon/
styles/
  _variables.scss  Design tokens
  _mixins.scss     Breakpoints / reduced motion helpers
```

## Assumptions

- Custom characters, portraits, shapes, and icons are used instead of the reference assets.
- The preloader uses a fixed short duration because the page has no remote data to wait for.
- Buttons are intentionally non-functional beyond hover/focus and same-page anchors.
- `next/font/google` is not used so production builds are reliable in restricted CI or offline environments.

## Verification

```bash
npm run build
```
