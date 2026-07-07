import Lenis from "lenis";
import { gsap, ScrollTrigger } from "./gsap";
import type { Cleanup } from "@/types/animation";

// Boots Lenis and drives it + ScrollTrigger off GSAP's single rAF ticker (avoids
// smooth-scroll vs ScrollTrigger jank). Returns a cleanup.
export function initSmoothScroll(): Cleanup {
  const lenis = new Lenis({
    duration: 1.1,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.5,
  });

  lenis.on("scroll", ScrollTrigger.update);

  const raf = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  return () => {
    gsap.ticker.remove(raf);
    lenis.destroy();
  };
}
