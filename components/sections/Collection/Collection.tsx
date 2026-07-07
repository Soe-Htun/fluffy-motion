"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/animations";
import { prefersReducedMotion } from "@/utils";
import styles from "./Collection.module.scss";

const FILTERS = ["cat", "image", "shirt", "hand", "hair", "glasses", "smile", "reset"];

const IMAGES = Array.from({ length: 16 }, (_, index) => ({
  id: String(index + 1).padStart(2, "0"),
  src: `/scene/webp/humans/img${index + 1}.webp`,
}));

function FilterIcon({ type }: { type: string }) {
  return (
    <span className={`${styles.filterIcon} ${styles[`filter-${type}`]}`} aria-hidden="true" />
  );
}

interface CollectionProps {
  active: boolean;
  onTop: () => void;
}

export default function Collection({ active, onTop }: CollectionProps) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !active) return;

    const heading = root.querySelector<HTMLElement>(`.${styles.headingReveal}`);
    const cards = gsap.utils.toArray<HTMLElement>(
      root.querySelectorAll(`.${styles.tile}`)
    );

    if (prefersReducedMotion()) {
      gsap.set([heading, ...cards], { opacity: 1, y: 0 });
      return;
    }

    gsap.context(() => {
      gsap.fromTo(
        heading,
        { opacity: 0, y: 50 },
        { opacity: 1, y: 0, duration: 0.8, ease: "expo.out" }
      );
      gsap.fromTo(
        cards,
        { opacity: 0, y: 60, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.75,
          stagger: 0.025,
          ease: "expo.out",
        },
        );
    }, root);

    return () => {
      gsap.set([heading, ...cards], { opacity: 1 });
    };
  }, [active]);

  return (
    <section className={styles.collection} ref={rootRef} id="collection">
      <header className={styles.header}>
        <img
          className={`${styles.headingImage} ${styles.headingReveal}`}
          src="/scene/webp/tex/logo.webp"
          alt="Fluffy HUGS"
          width={2048}
          height={401}
        />
        <button className={styles.topLink} type="button" onClick={onTop}>
          TOP
        </button>
      </header>

      <aside className={styles.filterRail} aria-label="Collection filters">
        {FILTERS.map((filter) => (
          <button
            className={styles.filterButton}
            key={filter}
            type="button"
            aria-label={filter}
          >
            <FilterIcon type={filter} />
          </button>
        ))}
      </aside>

      <div className={styles.grid}>
        {[...IMAGES, ...IMAGES].map((item, index) => (
          <article className={styles.tile} key={`${item.id}-${index}`}>
            <img src={item.src} alt={`Fluffy HUGS gallery item ${item.id}`} />
          </article>
        ))}
      </div>
    </section>
  );
}
