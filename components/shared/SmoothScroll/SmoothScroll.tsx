"use client";

// The reference interaction is wheel-driven slide navigation rather than native
// document scrolling, so this wrapper intentionally leaves scroll control to page.tsx.
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
