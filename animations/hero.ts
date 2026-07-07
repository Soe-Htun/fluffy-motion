import { gsap } from "./gsap";
import type { Cleanup, HeroElements } from "@/types/animation";

// Entrance: the character wall fades/scales in, then the copy reveals. Reduced
// motion snaps to the final state.
export function playHeroEntrance(
  { reveals, wall }: HeroElements,
  reduced: boolean
): void {
  const revealTargets = reveals.filter(Boolean);

  if (reduced) {
    gsap.set(revealTargets, { opacity: 1, y: 0 });
    if (wall) gsap.set(wall, { opacity: 1, scale: 1 });
    return;
  }

  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

  // fromTo keeps each target's start state deterministic regardless of offsets.
  if (wall) {
    tl.fromTo(
      wall,
      { opacity: 0, scale: 1.08 },
      { opacity: 1, scale: 1, duration: 1.4 }
    );
  }

  tl.fromTo(
    revealTargets,
    { y: 60, opacity: 0 },
    { y: 0, opacity: 1, duration: 1, stagger: 0.12 },
    "-=0.9"
  );
}

// Seamless top→bottom drift of the character wall. The track holds two identical
// grids; animating yPercent -50 → 0 loops with no visible seam. Reduced motion
// leaves it static. Returns a cleanup.
export function initCharacterWall(
  track: HTMLElement,
  reduced: boolean
): Cleanup {
  if (reduced) return () => {};

  const tween = gsap.fromTo(
    track,
    { yPercent: -50 },
    { yPercent: 0, duration: 40, ease: "none", repeat: -1 }
  );

  return () => {
    tween.kill();
  };
}
