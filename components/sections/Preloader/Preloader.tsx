"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, createPreloaderTimeline } from "@/animations";
import { prefersReducedMotion } from "@/utils";
import styles from "./Preloader.module.scss";

interface PreloaderProps {
  /** Fired once the exit animation has finished and the overlay is gone. */
  onComplete: () => void;
}

// Full-screen preloader. Owns refs; timeline logic lives in animations/preloader.
export default function Preloader({ onComplete }: PreloaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    // Reduced motion: skip the show, reveal immediately.
    if (prefersReducedMotion()) {
      onComplete();
      setDone(true);
      return;
    }

    const root = rootRef.current;
    if (!root) return;

    const tl = createPreloaderTimeline({
        center: centerRef.current,
        panels: gsap.utils.toArray<HTMLElement>(
          root.querySelectorAll("[data-panel]")
        ),
        onComplete: () => {
          setDone(true);
          onComplete();
        },
      });

    return () => {
      tl.kill();
    };
  }, [onComplete]);

  if (done) return null;

  return (
    <div className={styles.preloader} ref={rootRef} aria-hidden="true">
      {/* curtain panels */}
      <div className={styles.panels}>
        <div className={styles.panel} data-panel />
        <div className={styles.panel} data-panel />
      </div>

      <div className={styles.center} ref={centerRef}>
        {/* Looping character + "LOADING" text are baked into the webp. */}
        <img
          className={styles.art}
          src="/loading.webp"
          alt="Loading"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      </div>
    </div>
  );
}
