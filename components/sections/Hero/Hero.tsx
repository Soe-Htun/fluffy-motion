"use client";

import { useEffect, useRef } from "react";
import { gsap, playHeroEntrance } from "@/animations";
import CharacterWall from "@/components/shared/CharacterWall";
import { prefersReducedMotion } from "@/utils";
import styles from "./Hero.module.scss";

interface HeroProps {
  start: boolean;
}

export default function Hero({ start }: HeroProps) {
  const rootRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!start || !rootRef.current) return;

    const root = rootRef.current;
    const reveals = gsap.utils.toArray<HTMLElement>(
      root.querySelectorAll(`.${styles.reveal}`)
    );

    gsap.context(() => {
      playHeroEntrance({ reveals, wall: sceneRef.current }, prefersReducedMotion());
    }, root);

    return () => {
      gsap.set([sceneRef.current, ...reveals], { opacity: 1 });
    };
  }, [start]);

  return (
    <section className={styles.hero} ref={rootRef} id="hero">
      <div className={styles.scene} ref={sceneRef}>
        <CharacterWall />
      </div>
    </section>
  );
}
