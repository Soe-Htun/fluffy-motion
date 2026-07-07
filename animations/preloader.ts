import { gsap } from "./gsap";
import type { PreloaderElements } from "@/types/animation";

interface PreloaderOptions extends PreloaderElements {
  onComplete: () => void;
}

// Hold while the loading art plays, then fade the content out and wipe the curtain.
export function createPreloaderTimeline({
  center,
  panels,
  onComplete,
}: PreloaderOptions): gsap.core.Timeline {
  const tl = gsap.timeline({ onComplete });

  tl.to({}, { duration: 2 }) // hold — let the character animation play
    .to(center, { y: -40, opacity: 0, duration: 0.5, ease: "power2.in" })
    .to(
      panels,
      {
        scaleY: 0,
        duration: 0.8,
        ease: "power4.inOut",
        stagger: 0.08,
        transformOrigin: "top",
      },
      "-=0.1"
    );

  return tl;
}
