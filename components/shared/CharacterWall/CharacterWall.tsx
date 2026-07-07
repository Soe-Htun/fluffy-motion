import type { CSSProperties } from "react";
import styles from "./CharacterWall.module.scss";

const HUMAN_COUNT = 16;
const COLS = 6;
const TILE_COUNT = 120;

// One full bob cycle; the per-column delay below spreads that cycle across the
// columns so the whole crowd ripples in a smooth left-to-right wave.
const BOB_DURATION = 2.8;

const TILES = Array.from({ length: TILE_COUNT }, (_, i) => {
  const col = i % COLS;
  const row = Math.floor(i / COLS);
  const humanIndex = ((i * 7 + row * 3 + col * 5) % HUMAN_COUNT) + 1;
  return {
    src: `/scene/webp/humans/img${humanIndex}.webp`,
    rot: ((i * 7) % 14) - 7,
    scale: 1.0 + ((i * 5) % 7) * 0.02,
    // brick-style stagger so the crowd never reads as flat rows
    shiftX: `${((row % 2) * 2 - 1) * 3}%`,
    shiftY: `${(col % 2 === 0 ? -1 : 1) * 4 + (((i * 3) % 5) - 2) * 2}%`,
    // Wave: each column is offset by a slice of the cycle (with a gentle
    // diagonal from the row term) so the bob travels across the crowd.
    delay: -((col * BOB_DURATION) / COLS + row * 0.08),
    direction: col % 2 === 0 ? "normal" : "reverse",
    layer: row,
  };
});

// Full-bleed crowd made from the supplied WEBP human assets. Each tile keeps its
// grid position while the image inside bobs vertically.
export default function CharacterWall() {
  return (
    <div className={styles.wall} aria-hidden="true">
      <div className={styles.grid}>
        {TILES.map((tile, index) => (
          <div
            key={`${tile.src}-${index}`}
            className={styles.tile}
            style={{
              "--rotation": `${tile.rot}deg`,
              "--scale": tile.scale,
              "--shift-x": tile.shiftX,
              "--shift-y": tile.shiftY,
              "--delay": `${tile.delay}s`,
              "--direction": tile.direction,
              "--layer": tile.layer,
            } as CSSProperties}
          >
            <img src={tile.src} alt="" draggable="false" />
          </div>
        ))}
      </div>
      <div className={styles.veil} />
    </div>
  );
}
