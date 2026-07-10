"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { gsap } from "@/animations";
import { prefersReducedMotion } from "@/utils";
import styles from "./About.module.scss";

type StoryVariant =
  | "animals"
  | "network"
  | "gather"
  | "project"
  | "brand";

const GATHER_ARC = [
  { cell: 1, left: 41, top: 9, rotate: -14 }, // panda
  { cell: 11, left: 32, top: 20, rotate: -28 }, // grey tabby
  { cell: 8, left: 51, top: 6, rotate: 14 }, // black cat
  { cell: 7, left: 62, top: 13, rotate: 34 }, // tortoiseshell
  { cell: 4, left: 49, top: 24, rotate: 2 }, // cream
  { cell: 2, left: 37, top: 30, rotate: 58 }, // black + collar
  { cell: 5, left: 59, top: 28, rotate: 18 }, // cow-spotted
  { cell: 3, left: 45, top: 36, rotate: -38 }, // white + collar
];

const ANIMALS = Array.from({ length: 15 }, (_, index) => ({
  id: index,
  className: `animal${index + 1}`,
  lane: `lane${index + 1}`,
}));

const PROJECT_ANIMALS = Array.from({ length: 30 }, (_, index) => ({
  id: index,
  className: `animal${(index % 15) + 1}`,
  lane: `projectLane${index + 1}`,
}));

// blobs drift left just like the animal stream.
type BubbleSpec = { variant: number; left: number; top: number; width: number };

const BUBBLE_TILES = [0, 106, 212];

// Small, well-spaced blobs (widths tuned so bounding boxes never overlap and
// the loop stays seamless across the 106vw tile boundary).
const PROJECT_BUBBLES: readonly BubbleSpec[] = [
  { variant: 1, left: 2, top: 30, width: 10 },
  { variant: 3, left: 16, top: 2, width: 13 },
  { variant: 5, left: 30, top: 52, width: 12 },
  { variant: 4, left: 44, top: 8, width: 11 },
  { variant: 2, left: 56, top: 60, width: 11 },
  { variant: 3, left: 68, top: 20, width: 13 },
  { variant: 5, left: 82, top: 66, width: 13 },
  { variant: 4, left: 92, top: 32, width: 10 },
];
type RiseBubbleSpec = {
  variant: number;
  left: number;
  width: number;
  duration: number;
  delay: number;
};

const BRAND_BUBBLES: readonly RiseBubbleSpec[] = [
  { variant: 1, left: 7, width: 10, duration: 3, delay: -1 },
  { variant: 5, left: 25, width: 12, duration: 5, delay: -5 },
  { variant: 4, left: 45, width: 11, duration: 5.5, delay: -8 },
  { variant: 2, left: 63, width: 13, duration: 4, delay: -3 },
  { variant: 5, left: 80, width: 10, duration: 6.8, delay: -6.5 },
  { variant: 3, left: 92, width: 12, duration: 3.6, delay: -9.5 },
];
// Round orbit coordinates to 3 decimals so SSR and client agree. Math.cos/sin
const orbitPercent = (deg: number, fn: (radians: number) => number) =>
  Math.round((50 + fn((deg * Math.PI) / 180) * 50) * 1000) / 1000;

const OUTER_ORBIT_COUNT = 24;

const OUTER_ORBIT_ANIMALS = Array.from({ length: OUTER_ORBIT_COUNT }, (_, index) => ({
  id: index,
  className: `animal${(index % 15) + 1}`,
  angle: (index * 360) / OUTER_ORBIT_COUNT - 6,
}));

const MIDDLE_ORBIT_ANIMALS = Array.from({ length: 18 }, (_, index) => ({
  id: index + 100,
  className: `animal${((index * 4 + 2) % 15) + 1}`,
  angle: (index * 360) / 18 + 13,
}));

const INNER_ANIMAL_CLASSES = [9, 4, 1, 3, 5, 10, 11, 12, 14];

const INNER_ORBIT_ANIMALS = INNER_ANIMAL_CLASSES.map((n, index) => ({
  id: index + 200,
  className: `animal${n}`,
  angle: (index * 360) / INNER_ANIMAL_CLASSES.length + 8,
}));

const COPY_ASSETS = {
  animals: {
    src: "/attention/txt.webp",
    mobileSrc: "/attention/txt_sp.webp",
    width: 829,
    height: 226,
    alt: "ふわふわの動物たちに囲まれて暮らしたい",
  },
  project: {
    src: "/attention/txt.webp",
    mobileSrc: "/attention/txt_sp.webp",
    width: 829,
    height: 226,
    alt: "ふわふわの動物たちに囲まれて暮らしたい",
  },
  gather: {
    src: "/attention/txt.webp",
    mobileSrc: "/attention/txt_sp.webp",
    width: 829,
    height: 226,
    alt: "大好きな動物と一緒に",
  },
  brand: {
    src: "/scene/webp/tex/logo.webp",
    mobileSrc: "/scene/webp/tex/logo.webp",
    width: 2048,
    height: 401,
    alt: "Fluffy HUGS",
  },
  network: {
    src: "/scene/webp/tex/text.webp",
    mobileSrc: "/scene/webp/tex/text.webp",
    width: 340,
    height: 193,
    alt: "Fluffy HUGS NFT collection",
  },
} satisfies Record<
  StoryVariant,
  {
    src: string;
    mobileSrc: string;
    width: number;
    height: number;
    alt: string;
  }
>;
function BubbleField({
  bubbles,
  className,
}: {
  bubbles: readonly BubbleSpec[];
  className: string;
}) {
  return (
    <div className={className} aria-hidden="true">
      {BUBBLE_TILES.map((offset, tile) =>
        bubbles.map((bubble, index) => (
          <span
            key={`${tile}-${index}`}
            className={`${styles.fieldBubble} ${styles.bubble} ${
              styles[`bubble${bubble.variant}`]
            }`}
            style={
              {
                left: `${offset + bubble.left}cqw`,
                top: `${bubble.top}%`,
                width: `${bubble.width}cqw`,
              } as CSSProperties
            }
          />
        ))
      )}
    </div>
  );
}

export default function About({
  active,
  variant,
}: {
  active: boolean;
  variant: StoryVariant;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const copyAsset = COPY_ASSETS[variant];
  const animalRings = [
    { className: styles.outerOrbit, animals: OUTER_ORBIT_ANIMALS },
    { className: styles.middleOrbit, animals: MIDDLE_ORBIT_ANIMALS },
    { className: styles.innerOrbit, animals: INNER_ORBIT_ANIMALS },
  ];
  const gatherDelay = (left: number, top: number) => {
    const distance = Math.hypot(left - 50, top - 22);
    return `${Math.round(distance * 24)}ms`;
  };

  // Gather intro: flash particles.webp when the slide becomes active, then fade
  // it out to reveal the animal cluster + girl.
  const [showParticles, setShowParticles] = useState(false);
  useEffect(() => {
    if (variant !== "gather" || !active) return;
    setShowParticles(true);
    const timer = window.setTimeout(() => setShowParticles(false), 1000);
    return () => window.clearTimeout(timer);
  }, [active, variant]);

  // On mobile/tablet (<=1024px) the stage becomes a fixed design canvas and uses
  // this scale so the desktop composition is preserved, just resized to fit (see
  // the .stage @media block in About.module.scss). On desktop the stage fills the
  // viewport fluidly and this value is unused. `max` (cover) fills the screen with
  // no blank bars, cropping the outermost edges; the dimensions MUST match
  // .stage's canvas.
  const STAGE_W = 1440;
  const STAGE_H = 1046;
  const [stageScale, setStageScale] = useState(1);
  useEffect(() => {
    const update = () =>
      setStageScale(
        Math.max(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H)
      );
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const pulseAnimal = (event: PointerEvent<HTMLElement>) => {
    const target = event.currentTarget;
    target.classList.remove(styles.animalPulse);
    // Restart the one-shot animation when the same animal is hovered again.
    void target.offsetWidth;
    target.classList.add(styles.animalPulse);
    // Drop the class once the pulse finishes so the animal fully returns to its
    // resting state (z-index, layer) instead of staying elevated.
    target.addEventListener(
      "animationend",
      () => target.classList.remove(styles.animalPulse),
      { once: true }
    );
  };

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !active) return;

    const reduce = prefersReducedMotion();
    const stream = root.querySelector<HTMLElement>(`.${styles.animalStream}`);
    const isAnimals = variant === "animals";

    // For the animals slide the stream itself no longer block-fades — its sprites
    // pop in center-out instead — so keep it out of the generic reveal batch.
    const revealTargets = gsap.utils
      .toArray<HTMLElement>(root.querySelectorAll(`.${styles.reveal}`))
      .filter((el) => !(isAnimals && el === stream));

    const ctx = gsap.context(() => {
      if (reduce) {
        gsap.set(revealTargets, { opacity: 1, y: 0 });
      } else {
        gsap.fromTo(
          revealTargets,
          { opacity: 0, y: 52 },
          {
            opacity: 1,
            y: 0,
            duration: 0.95,
            stagger: 0.1,
            ease: "expo.out",
          }
        );
      }

      if (!isAnimals || !stream) return;
      const sprites = gsap.utils.toArray<HTMLElement>(
        stream.querySelectorAll(`.${styles.animal}`)
      );

      gsap.set(stream, { opacity: 1, y: 0 });

      if (reduce) {
        gsap.set(sprites, { opacity: 1, scale: 1, y: 0 });
        return;
      }

      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      const ordered = sprites
        .map((el) => {
          const r = el.getBoundingClientRect();
          const dx = r.left + r.width / 2 - cx;
          const dy = r.top + r.height / 2 - cy;
          return { el, dist: Math.hypot(dx, dy) };
        })
        .sort((a, b) => a.dist - b.dist)
        .map((item) => item.el);

      gsap.fromTo(
        ordered,
        { opacity: 0, scale: 0.6, y: -8 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.4,
          ease: "back.out(1.6)",
          stagger: { amount: 1 },
        }
      );
    }, root);

    return () => ctx.revert();
  }, [active, variant]);

  const waveText = (text: string) => {
  return text.split('').map((char, index) => {
    if (char === ' ') {
      return (
        <span 
          key={index} 
          className={styles.char} 
          style={{ '--char-index': index } as React.CSSProperties}
        >
          &nbsp;
        </span>
      );
    }
    if (char === '３' || char === '，' || char === '、') {
      return (
        <span 
          key={index} 
          className={styles.char} 
          style={{ '--char-index': index } as React.CSSProperties}
        >
          {char}
        </span>
      );
    }
    return (
      <span 
        key={index} 
        className={styles.char} 
        style={{ '--char-index': index } as React.CSSProperties}
      >
        {char}
      </span>
    );
  });
};

  return (
    <section className={`${styles.about} ${styles[variant]}`} ref={rootRef}>
      <div
        className={styles.stage}
        style={{ "--stage-scale": stageScale } as CSSProperties}
      >
      {variant === "network" ? (
        <div className={`${styles.spaceScene} ${styles.reveal}`} aria-hidden="true">
          <span className={`${styles.spacePlanet} ${styles.spacePlanetOne}`} />
          <span className={`${styles.spacePlanet} ${styles.spacePlanetTwo}`} />
          <span className={`${styles.spacePlanet} ${styles.spacePlanetThree}`} />
          <span className={`${styles.spacePlanet} ${styles.spacePlanetFour}`} />
          <span className={`${styles.spacePlanet} ${styles.spacePlanetFive}`} />
          <span className={`${styles.spaceOrbitPlanet} ${styles.spaceOrbitPlanetOne}`} />
          <span className={`${styles.spaceOrbitPlanet} ${styles.spaceOrbitPlanetTwo}`} />
          <span className={`${styles.spaceOrbitPlanet} ${styles.spaceOrbitPlanetThree}`} />
          <span className={`${styles.spaceDot} ${styles.spaceDotOne}`} />
          <span className={`${styles.spaceDot} ${styles.spaceDotTwo}`} />
          <span className={`${styles.spaceDot} ${styles.spaceDotThree}`} />
          <span className={`${styles.spaceStar} ${styles.spaceStarOne}`} />
          <span className={`${styles.spaceStar} ${styles.spaceStarTwo}`} />
          <span className={`${styles.spaceStar} ${styles.spaceStarThree}`} />
          <span className={`${styles.spaceStar} ${styles.spaceStarFour}`} />
          <span className={`${styles.spaceStar} ${styles.spaceStarFive}`} />
          <span className={`${styles.imageStar} ${styles.imageStarBigOne}`} />
          <span className={`${styles.imageStar} ${styles.imageStarSmallOne}`} />
          <span className={`${styles.imageStar} ${styles.imageStarSmallTwo}`} />
          <span className={`${styles.bubbleAnimal} ${styles.bubbleAnimalOne} ${styles.animal7}`}>
            <span className={styles.animal} />
          </span>
          <span className={`${styles.bubbleAnimal} ${styles.bubbleAnimalTwo} ${styles.animal9}`}>
            <span className={styles.animal} />
          </span>
          <span className={`${styles.bubbleAnimal} ${styles.bubbleAnimalThree} ${styles.animal13}`}>
            <span className={styles.animal} />
          </span>
          <span className={`${styles.bubbleAnimal} ${styles.bubbleAnimalFour} ${styles.animal3}`}>
            <span className={styles.animal} />
          </span>
          <span className={`${styles.bubbleAnimal} ${styles.bubbleAnimalFive} ${styles.animal12}`}>
            <span className={styles.animal} />
          </span>
          <span className={`${styles.bubbleAnimal} ${styles.bubbleAnimalSix} ${styles.animal5}`}>
            <span className={styles.animal} />
          </span>
          <span className={`${styles.bubbleAnimal} ${styles.bubbleAnimalSeven} ${styles.animal8}`}>
            <span className={styles.animal} />
          </span>
          <span className={`${styles.bubbleAnimal} ${styles.bubbleAnimalEight} ${styles.animal11}`}>
            <span className={styles.animal} />
          </span>
          <span className={`${styles.bubbleAnimal} ${styles.bubbleAnimalNine} ${styles.animal1}`}>
            <span className={styles.animal} />
          </span>
          <img
            className={styles.spaceHuman}
            src="/loading.webp"
            alt=""
            width={300}
            height={300}
          />
          <div className={styles.spaceCopy}>
            <p>{waveText("ブロックチェーンネットワークを使い")}</p>
            <p>{waveText("世界中の動物好きな人たちにFluffy HUGSの")}</p>
            <p>{waveText("かわいい動物たちのNFTを届けていきます")}</p>
          </div>
        </div>
      ) : null}

      {variant === "brand" ? (
        <div className={`${styles.brandScene} ${styles.reveal}`} aria-hidden="true">
          <div className={styles.brandBubbles} aria-hidden="true">
            {BRAND_BUBBLES.map((bubble, index) => (
              <span
                key={index}
                className={`${styles.brandRiseBubble} ${styles.bubble} ${
                  styles[`bubble${bubble.variant}`]
                }`}
                style={
                  {
                    left: `${bubble.left}cqw`,
                    width: `${bubble.width}cqw`,
                    animationDuration: `${bubble.duration}s`,
                    animationDelay: `${bubble.delay}s`,
                  } as CSSProperties
                }
              />
            ))}
          </div>
          <img
            className={styles.brandWord}
            src="/scene/webp/tex/logo.webp"
            alt=""
            width={2048}
            height={401}
          />
          <img
            className={styles.brandHuman}
            src="/loading.webp"
            alt=""
            width={300}
            height={300}
          />
        </div>
      ) : null}

      {variant === "project" ? (
        <BubbleField
          bubbles={PROJECT_BUBBLES}
          className={`${styles.bubbleField} ${styles.projectBubbles}`}
        />
      ) : null}

      {variant === "gather" ? (
        <div className={styles.gatherScene}>
          <div
            className={`${styles.gatherArc} ${styles.reveal} ${
              showParticles ? styles.gatherArcIntro : styles.gatherArcReveal
            }`}
            aria-hidden="true"
          >
            {GATHER_ARC.map((animal, index) => (
              <span
                key={index}
                className={`${styles.gatherAnimal} ${styles[`animalB${animal.cell}`]}`}
                onPointerEnter={pulseAnimal}
                style={
                  {
                    left: `${animal.left}cqw`,
                    top: `${animal.top}%`,
                    rotate: `${animal.rotate}deg`,
                    "--gather-delay": gatherDelay(animal.left, animal.top),
                  } as CSSProperties
                }
              >
                {/* Intro particle icon, then the animal — same box/size/position. */}
                <span
                  className={`${styles.gatherParticle} ${
                    styles[`particle${(index % 7) + 1}`]
                  }`}
                />
                <span className={styles.animalB} />
              </span>
            ))}
          </div>
          <img
            className={`${styles.gatherGirl} ${styles.reveal}`}
            src="/scene/webp/tex/human.webp"
            alt=""
            width={863}
            height={2000}
          />
          <div className={`${styles.gatherCopy} ${styles.reveal}`}>
            <p>{waveText("大好きな動物と一緒に、あなたらしさを")}</p>
            <p>{waveText("表現するために、Fluffy HUGS")}</p>
            <p>{waveText("プロジェクトを開始しました。")}</p>
          </div>
        </div>
      ) : null}

      {variant !== "network" && variant !== "brand" && variant !== "gather" ? (
        <div className={styles.walkGroup}>
          <span className={styles.human} aria-hidden="true">
            <img src="/loading.webp" alt="" width={300} height={300} />
          </span>
          <div className={styles.copy}>
            {variant === "project" ? (
              <div className={styles.projectCopy}>
                <h2>大好きな動物と一緒に、あなたらしさを</h2>
                <p>表現するために、Fluffy HUGS</p>
                <p>プロジェクトを開始しました。</p>
              </div>
            ) : 
            variant === "animals" ? (
              <div className={styles.animalCopy}>
                <p>{waveText("Fluffy HUGS は、")}</p>
                <p>{waveText("可愛い動物達を描いた３，３３３体の")}</p>
                <p>{waveText("ジェネラティブ NFTで")}</p>
                <p>{waveText("生成され、世界中にコミュニティの")}</p>
                <p>{waveText("輪を広げてまいります。")}</p>
              </div>
            )

            : (
              <picture>
                <source media="(max-width: 640px)" srcSet={copyAsset.mobileSrc} />
                <img
                  src={copyAsset.src}
                  alt={copyAsset.alt}
                  width={copyAsset.width}
                  height={copyAsset.height}
                />
              </picture>
            )}
          </div>
        </div>
      ) : null}

      <div className={`${styles.animalStream} ${styles.reveal}`} aria-hidden="true">
        {variant === "animals" ? (
          animalRings.map((ring, ringIndex) => (
            <div
              key={ring.className || `ring-${ringIndex}`}
              className={`${styles.orbitRing} ${ring.className}`}
            >
              {ring.animals.map((animal) => (
                <span
                  key={animal.id}
                  className={[
                    styles.animalWrap,
                    styles[animal.className],
                  ].join(" ")}
                  onPointerEnter={pulseAnimal}
                  style={
                    {
                      left: `${orbitPercent(animal.angle, Math.cos)}%`,
                      top: `${orbitPercent(animal.angle, Math.sin)}%`,
                      rotate: `${animal.angle}deg`,
                    } as CSSProperties
                  }
                >
                  <span className={styles.animal} />
                </span>
              ))}
            </div>
          ))
        ) : (
          (variant === "project" ? PROJECT_ANIMALS : ANIMALS).map((animal) => (
              <span
                key={animal.id}
                className={[
                  styles.animalWrap,
                  styles[animal.className],
                  styles[animal.lane],
                ].join(" ")}
                onPointerEnter={pulseAnimal}
              >
                <span className={styles.animal} />
              </span>
          ))
        )}
      </div>
      <img
        className={`${styles.texture} ${styles.reveal}`}
        src={
          variant === "project"
            ? "/scene/webp/tex/background.webp"
            : "/scene/webp/tex/particles.webp"
        }
        alt=""
        aria-hidden="true"
      />
      </div>
      <img
        className={styles.noise}
        src="/scene/webp/noise.png"
        alt=""
        aria-hidden="true"
      />
    </section>
  );
}
