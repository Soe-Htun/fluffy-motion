import { gsap, ScrollTrigger } from "./gsap";
import type { Cleanup, CollectionElements } from "@/types/animation";

// Header reveal + card batch-reveal on scroll. ScrollTrigger.batch groups cards
// crossing the threshold together (cheaper than one trigger each). Reduced motion
// shows everything immediately. Returns a cleanup.
export function initCollectionReveals(
  { root, header, headings, cards }: CollectionElements,
  reduced: boolean
): Cleanup {
  const ctx = gsap.context(() => {
    if (reduced) {
      gsap.set([...headings, ...cards], { opacity: 1, y: 0 });
      return;
    }

    gsap.to(headings, {
      y: 0,
      opacity: 1,
      duration: 0.9,
      ease: "expo.out",
      stagger: 0.1,
      scrollTrigger: { trigger: header, start: "top 80%" },
    });

    ScrollTrigger.batch(cards, {
      start: "top 88%",
      onEnter: (batch) =>
        gsap.to(batch, {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "expo.out",
          stagger: 0.09,
          overwrite: true,
        }),
    });
  }, root);

  // Recompute after mount in case fonts/Lenis shift layout.
  ScrollTrigger.refresh();

  return () => ctx.revert();
}
