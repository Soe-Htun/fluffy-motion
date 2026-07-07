import type { CharacterVariant } from "@/types";

const PALETTES: Record<CharacterVariant, { a: string; b: string; cheek: string }> = {
  peach: { a: "#ffb199", b: "#ff6ba9", cheek: "#ff3d7f" },
  grape: { a: "#a18cd1", b: "#7c5cff", cheek: "#6a3fe0" },
  mint: { a: "#8ff7d8", b: "#4be3c0", cheek: "#12b48f" },
  lemon: { a: "#ffe29f", b: "#ffd166", cheek: "#f2a900" },
  berry: { a: "#ff9a9e", b: "#f6416c", cheek: "#c2185b" },
};

interface CharacterProps {
  variant?: CharacterVariant;
  className?: string;
  /** Decorative by default; pass a label to expose it to assistive tech. */
  label?: string;
}

// Self-contained "fluffy" creature as inline SVG, tinted per variant.
export default function Character({ variant = "peach", className, label }: CharacterProps) {
  const { a, b, cheek } = PALETTES[variant];
  const gid = `grad-${variant}`;

  return (
    <svg
      className={className}
      viewBox="0 0 200 200"
      role={label ? "img" : "presentation"}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id={gid} cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor={a} />
          <stop offset="100%" stopColor={b} />
        </radialGradient>
      </defs>

      {/* ears */}
      <ellipse className="ear" cx="58" cy="42" rx="20" ry="26" fill={b} />
      <ellipse className="ear" cx="142" cy="42" rx="20" ry="26" fill={b} />

      {/* body — a soft rounded blob */}
      <path
        className="blob"
        fill={`url(#${gid})`}
        d="M100 30c34 0 62 24 62 62 0 30-14 54-40 66-14 6-30 6-44 0-26-12-40-36-40-66 0-38 28-62 62-62Z"
      />

      {/* cheeks */}
      <circle className="cheek" cx="66" cy="112" r="11" fill={cheek} opacity="0.55" />
      <circle className="cheek" cx="134" cy="112" r="11" fill={cheek} opacity="0.55" />

      {/* eyes */}
      <circle className="eye" cx="80" cy="96" r="9" fill="#1a1430" />
      <circle className="eye" cx="120" cy="96" r="9" fill="#1a1430" />
      <circle cx="83" cy="93" r="3" fill="#fff" />
      <circle cx="123" cy="93" r="3" fill="#fff" />

      {/* smile */}
      <path
        d="M86 118c4 6 24 6 28 0"
        stroke="#1a1430"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
