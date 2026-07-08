"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Preloader from "@/components/sections/Preloader";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import styles from "./page.module.scss";

const STORY_SLIDES = 7;

const SOCIALS = [
  { src: "/logo/discord.svg", label: "Discord" },
  { src: "/logo/opensea.svg", label: "OpenSea" },
  { src: "/logo/twitter.svg", label: "Twitter" },
];

export default function Home() {
  // `loaded` flips once the preloader's exit animation finishes; it gates the
  // hero entrance so the two never overlap.
  const [loaded, setLoaded] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [previousSlide, setPreviousSlide] = useState(0);
  // White veil: opaque on first paint (fades out once loaded → fade-in-from-white)
  // and briefly flashed on each slide change so transitions pass through white.
  const [veil, setVeil] = useState(true);
  const skipFirstVeil = useRef(true);

  // The reference uses wheel-driven slide transitions, not native document scroll.
  useEffect(() => {
    document.body.dataset.loading = loaded ? "false" : "true";
    document.body.dataset.slideMode = loaded ? "true" : "false";
  }, [loaded]);

  const handleLoaded = useCallback(() => setLoaded(true), []);

  // Fade the page in from white once the preloader hands off.
  useEffect(() => {
    if (loaded) setVeil(false);
  }, [loaded]);

  // On every slide change, flash the veil to white then fade it back out so the
  // transition passes through white. Skip the very first run (that's the load
  // fade-in, handled above).
  useEffect(() => {
    if (!loaded) return;
    if (skipFirstVeil.current) {
      skipFirstVeil.current = false;
      return;
    }
    setVeil(true);
    const timer = window.setTimeout(() => setVeil(false), 200);
    return () => window.clearTimeout(timer);
  }, [activeSlide, loaded]);

  useEffect(() => {
    if (!loaded) return;

    let locked = false;
    const unlock = () => {
      locked = false;
    };

    const onWheel = (event: WheelEvent) => {
      const intent =
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
          ? event.deltaX
          : event.deltaY;
      if (Math.abs(intent) < 8) return;

      event.preventDefault();
      if (locked) return;
      locked = true;
      window.setTimeout(unlock, 900);

      setActiveSlide((current) => {
        const next =
          intent > 0
            ? (current + 1) % STORY_SLIDES
            : (current - 1 + STORY_SLIDES) % STORY_SLIDES;
        if (current !== next) setPreviousSlide(current);
        return next;
      });
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowDown" || event.key === "PageDown") {
        setActiveSlide((current) => {
          const next = (current + 1) % STORY_SLIDES;
          if (current !== next) setPreviousSlide(current);
          return next;
        });
      }
      if (event.key === "ArrowUp" || event.key === "PageUp") {
        setActiveSlide((current) => {
          const next = (current - 1 + STORY_SLIDES) % STORY_SLIDES;
          if (current !== next) setPreviousSlide(current);
          return next;
        });
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [loaded]);

  const slideClass = (index: number) =>
    `${styles.slide} ${
      activeSlide === index
        ? styles.activeSlide
        : previousSlide === index
          ? styles.exitingSlide
          : styles.inactiveSlide
    }`;

  return (
    <>
      {!loaded && <Preloader onComplete={handleLoaded} />}
      {loaded && (
        <header
          className={`${styles.header} ${
            activeSlide === 1 || activeSlide === 2 ? styles.headerLight : ""
          }`}
          aria-hidden="true"
        >
          <img
            src="/scene/webp/tex/logo.webp"
            alt=""
            width={2048}
            height={401}
          />
        </header>
      )}
      {loaded && (
        <div className={styles.social}>
          {SOCIALS.map((s) => (
            <a
              key={s.label}
              href="#"
              className={styles.socialBtn}
              aria-label={s.label}
              onClick={(e) => e.preventDefault()}
            >
              <img src={s.src} alt="" aria-hidden="true" />
            </a>
          ))}
        </div>
      )}
      {loaded && (
        <button
          type="button"
          className={styles.viewCollection}
          aria-label="View collection"
          onClick={(event) => event.preventDefault()}
        >
          <svg
            className={styles.viewCollectionSvg}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 -45 274.73 251.92"
            preserveAspectRatio="xMaxYMax meet"
            aria-hidden="true"
          >
            <path
              className={styles.viewCollectionShape}
              d="m225.68,15.74c-25.47-21.39-54.72-22.72-79.62,6.86-24.91,29.57-40.17,54.92-72.67,49.26-32.5-5.66-62.08,14.2-71.32,44.78-9.24,30.58,13.36,75.03,52.18,90.3,38.81,15.27,72.91,24.12,122.72.19,49.81-23.93,68.79-79.19,75.51-108.95,6.71-29.76-1.32-61.04-26.79-82.44Z"
            />
            <text className={styles.viewCollectionText} x="46%" y="45%">
              view collection
            </text>
          </svg>
        </button>
      )}
      <main className={styles.deck}>
        <section className={slideClass(0)} aria-hidden={activeSlide !== 0}>
          <About active={loaded && activeSlide === 0} variant="animals" />
        </section>
        <section className={slideClass(1)} aria-hidden={activeSlide !== 1}>
          <About active={loaded && activeSlide === 1} variant="network" />
        </section>
        <section className={slideClass(2)} aria-hidden={activeSlide !== 2}>
          <About active={loaded && activeSlide === 2} variant="gallery" />
        </section>
        <section className={slideClass(3)} aria-hidden={activeSlide !== 3}>
          <About active={loaded && activeSlide === 3} variant="gather" />
        </section>
        <section className={slideClass(4)} aria-hidden={activeSlide !== 4}>
          <About active={loaded && activeSlide === 4} variant="project" />
        </section>
        <section className={slideClass(5)} aria-hidden={activeSlide !== 5}>
          <About active={loaded && activeSlide === 5} variant="brand" />
        </section>
        <section className={slideClass(6)} aria-hidden={activeSlide !== 6}>
          <Hero start={loaded} />
        </section>
      </main>
      <div
        className={`${styles.veil} ${veil ? styles.veilShow : ""}`}
        aria-hidden="true"
      />
    </>
  );
}
