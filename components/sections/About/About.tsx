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
  | "gallery"
  | "gather"
  | "project"
  | "brand";

// Gather scene (shown before the leftward project scene): a static cluster of
// animals (cropped from animals.webp, a 5x4 grid) above the girl. `cell` is the
// 1-based sprite index; hover still grows each one.
const GATHER_ARC = [
  { cell: 1, left: 41, top: 9, rotate: -14 }, // panda
  { cell: 11, left: 32, top: 20, rotate: -28 }, // grey tabby
  { cell: 8, left: 51, top: 6, rotate: 14 }, // black cat
  { cell: 7, left: 62, top: 13, rotate: 34 }, // tortoiseshell
  { cell: 4, left: 49, top: 24, rotate: 2 }, // cream
  { cell: 2, left: 37, top: 30, rotate: 58 }, // black + collar
  { cell: 5, left: 59, top: 28, rotate: 18 }, // cow-spotted
  { cell: 3, left: 45, top: 36, rotate: -38 }, // white + collar
  { cell: 14, left: 69, top: 24, rotate: 44 }, // red panda
];

const ANIMALS = Array.from({ length: 15 }, (_, index) => ({
  id: index,
  className: `animal${index + 1}`,
  lane: `lane${index + 1}`,
  ring: "",
  angle: null as number | null,
  radius: null as string | null,
}));

const PROJECT_ANIMALS = Array.from({ length: 30 }, (_, index) => ({
  id: index,
  className: `animal${(index % 15) + 1}`,
  lane: `projectLane${index + 1}`,
  ring: "",
  angle: null as number | null,
  radius: null as string | null,
}));

// Each pastel blob is one crop from bubbles.webp via a `.bubbleN` sprite class.
// Every scene lays its blobs out in a 106vw-wide tile, repeated at 0/106/212vw,
// so the shared leftward scroll loop (projectLoopLeft, -106vw) never seams — the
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

// Blobs rising bottom-to-top behind the brand logo, each a crop from bubbles.webp
// with its own column, speed and stagger so they never pulse in sync.
type RiseBubbleSpec = {
  variant: number;
  left: number;
  width: number;
  duration: number;
  delay: number;
};

const BRAND_BUBBLES: readonly RiseBubbleSpec[] = [
  { variant: 1, left: 7, width: 10, duration: 11, delay: -1 },
  { variant: 5, left: 25, width: 12, duration: 13, delay: -5 },
  { variant: 4, left: 45, width: 11, duration: 11.5, delay: -8 },
  { variant: 2, left: 63, width: 13, duration: 12.5, delay: -3 },
  { variant: 5, left: 80, width: 10, duration: 10.5, delay: -6.5 },
  { variant: 3, left: 92, width: 12, duration: 12, delay: -9.5 },
];
// Round orbit coordinates to 3 decimals so SSR and client agree. Math.cos/sin
// aren't guaranteed bit-identical across JS engines (Node vs browser V8 can
// differ in the last ULP), which otherwise causes a React hydration mismatch on
// these inline left/top styles.
const orbitPercent = (deg: number, fn: (radians: number) => number) =>
  Math.round((50 + fn((deg * Math.PI) / 180) * 50) * 1000) / 1000;

const OUTER_ORBIT_ANIMALS = Array.from({ length: 18 }, (_, index) => ({
  id: index,
  className: `animal${(index % 15) + 1}`,
  ring: "outerRing",
  angle: (index * 360) / 18 - 6,
}));

const MIDDLE_ORBIT_ANIMALS = Array.from({ length: 14 }, (_, index) => ({
  id: index + 100,
  className: `animal${((index * 4 + 2) % 15) + 1}`,
  ring: "middleRing",
  angle: (index * 360) / 14 + 13,
}));

const INNER_ANIMAL_CLASSES = [9, 4, 1, 3, 5, 10, 11, 12, 14];

const INNER_ORBIT_ANIMALS = INNER_ANIMAL_CLASSES.map((n, index) => ({
  id: index + 200,
  className: `animal${n}`,
  ring: "innerRing",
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
  gallery: {
    src: "/scene/webp/tex/text.webp",
    mobileSrc: "/scene/webp/tex/text.webp",
    width: 340,
    height: 193,
    alt: "Fluffy HUGS NFT gallery",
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
const GALLERY_HUMANS = [
  "/scene/webp/humans/img4.webp",
  "/scene/webp/humans/img8.webp",
  "/scene/webp/humans/img12.webp",
];

// Blue fish drifting through the gallery air (see reference). Positions are in
// viewport units; each gets its own delay so they don't swim in lockstep.
const GALLERY_FISH = [
  { left: 31, top: 40, rotate: -18, delay: 0 },
  { left: 43, top: 47, rotate: 28, delay: -1.6 },
  { left: 39, top: 30, rotate: -52, delay: -3.1 },
  { left: 64, top: 58, rotate: 12, delay: -4.4 },
  { left: 12, top: 60, rotate: 58, delay: -2.2 },
  { left: 71, top: 42, rotate: -8, delay: -5.5 },
];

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
                left: `${offset + bubble.left}vw`,
                top: `${bubble.top}%`,
                width: `${bubble.width}vw`,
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

  // Gather intro: flash particles.webp when the slide becomes active, then fade
  // it out to reveal the animal cluster + girl.
  const [showParticles, setShowParticles] = useState(false);
  useEffect(() => {
    if (variant !== "gather" || !active) return;
    setShowParticles(true);
    const timer = window.setTimeout(() => setShowParticles(false), 1000);
    return () => window.clearTimeout(timer);
  }, [active, variant]);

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

    const targets = gsap.utils.toArray<HTMLElement>(
      root.querySelectorAll(`.${styles.reveal}`)
    );

    if (prefersReducedMotion()) {
      gsap.set(targets, { opacity: 1, y: 0 });
      return;
    }

    gsap.context(() => {
      gsap.fromTo(
        targets,
        { opacity: 0, y: 52 },
        {
          opacity: 1,
          y: 0,
          duration: 0.95,
          stagger: 0.1,
          ease: "expo.out",
        }
      );
    }, root);

    return undefined;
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
      {variant === "network" ? (
        <div className={`${styles.spaceScene} ${styles.reveal}`} aria-hidden="true">
          <span className={`${styles.spacePlanet} ${styles.spacePlanetOne}`} />
          <span className={`${styles.spacePlanet} ${styles.spacePlanetTwo}`} />
          <span className={`${styles.spacePlanet} ${styles.spacePlanetThree}`} />
          <span className={`${styles.spacePlanet} ${styles.spacePlanetFour}`} />
          <span className={`${styles.spacePlanet} ${styles.spacePlanetFive}`} />
          <span className={`${styles.spaceOrbitPlanet} ${styles.spaceOrbitPlanetOne}`} />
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
                    left: `${bubble.left}vw`,
                    width: `${bubble.width}vw`,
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

      {variant === "gallery" ? (
        <div className={`${styles.galleryScene} ${styles.reveal}`} aria-hidden="true">
          <div className={styles.galleryRoom}>
            <div className={styles.galleryCeiling}>
              <span className={styles.ceilingWave} />
              <span className={`${styles.ceilingBlob} ${styles.ceilingBlobGreen}`} />
              <span className={`${styles.ceilingBlob} ${styles.ceilingBlobCyan}`} />
            </div>
            <div className={styles.galleryWall} />
            <div className={styles.galleryFloor}>
              <span className={`${styles.galleryPedestal} ${styles.galleryPedestalOne}`} />
              <span className={`${styles.galleryPedestal} ${styles.galleryPedestalTwo}`} />
              <span className={`${styles.galleryPedestal} ${styles.galleryPedestalThree}`} />
            </div>
            {GALLERY_FISH.map((fish, index) => (
              <span
                key={`fish-${index}`}
                className={styles.galleryFish}
                style={
                  {
                    left: `${fish.left}vw`,
                    top: `${fish.top}%`,
                    rotate: `${fish.rotate}deg`,
                    animationDelay: `${fish.delay}s`,
                  } as CSSProperties
                }
              />
            ))}
            {[0, 1, 2].map((index) => (
              <figure
                key={index}
                className={`${styles.galleryFrame} ${styles[`galleryFrame${index + 1}`]}`}
              >
                <img
                  src={GALLERY_HUMANS[index]}
                  alt="Human portrait"
                />
                <span
                  className={`${styles.galleryAnimal} ${styles[`animal${index * 4 + 2}`]}`}
                >
                  <span className={styles.animal} />
                </span>
                <figcaption>FluffyHUGS#{index === 0 ? "425" : index === 1 ? "1892" : "2758"}</figcaption>
              </figure>
            ))}
            <span className={`${styles.galleryFloatAnimal} ${styles.galleryFloatOne} ${styles.animal3}`} onPointerEnter={pulseAnimal}>
              <span className={styles.animal} />
            </span>
            <span className={`${styles.galleryFloatAnimal} ${styles.galleryFloatTwo} ${styles.animal10}`} onPointerEnter={pulseAnimal}>
              <span className={styles.animal} />
            </span>
            <span className={`${styles.galleryFloatAnimal} ${styles.galleryFloatThree} ${styles.animal14}`} onPointerEnter={pulseAnimal}>
              <span className={styles.animal} />
            </span>
            <span className={`${styles.galleryFloatAnimal} ${styles.galleryFloatFour} ${styles.animal7}`} onPointerEnter={pulseAnimal}>
              <span className={styles.animal} />
            </span>
            <div className={styles.galleryCopy}>
              <p>種類のパーツを組み合わせから</p>
              <p>世界にピッタリな動物たちを生成してる</p>
              <p>Fluffy HUGSを探してください</p>
            </div>
          </div>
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
              showParticles ? styles.gatherArcIntro : ""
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
                    left: `${animal.left}vw`,
                    top: `${animal.top}%`,
                    rotate: `${animal.rotate}deg`,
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

      {variant !== "network" &&
      variant !== "brand" &&
      variant !== "gallery" &&
      variant !== "gather" ? (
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
                    animal.ring ? styles[animal.ring] : "",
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
      <img
        className={styles.noise}
        src="/scene/webp/noise.png"
        alt=""
        aria-hidden="true"
      />
    </section>
  );
}
