"use client";

import { useRef } from "react";
import { gsap } from "@/animations";
import { prefersReducedMotion } from "@/utils";
import Character from "@/components/shared/Character";
import type { Collectible } from "@/types";
import styles from "./Collection.module.scss";

// Collectible card with a pointer-tracked 3D tilt (off for reduced motion).
export default function CollectionCard({ item }: { item: Collectible }) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el || prefersReducedMotion()) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    gsap.to(el, {
      rotateY: px * 12,
      rotateX: -py * 12,
      duration: 0.4,
      ease: "power2.out",
      transformPerspective: 800,
    });
  };

  const handleLeave = () => {
    if (!cardRef.current) return;
    gsap.to(cardRef.current, {
      rotateX: 0,
      rotateY: 0,
      duration: 0.6,
      ease: "elastic.out(1, 0.5)",
    });
  };

  return (
    <article
      ref={cardRef}
      className={styles.card}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <div className={`${styles.badge} ${styles[`rarity-${item.rarity.toLowerCase()}`]}`}>
        {item.rarity}
      </div>

      <div className={styles.art}>
        <Character variant={item.variant} label={`${item.name} the ${item.variant} fluffy`} />
      </div>

      <div className={styles.meta}>
        <div>
          <h3 className={styles.name}>{item.name}</h3>
          <span className={styles.id}>#{item.id}</span>
        </div>
        <div className={styles.priceBox}>
          <span className={styles.priceLabel}>Price</span>
          <span className={styles.price}>{item.price}</span>
        </div>
      </div>
    </article>
  );
}
