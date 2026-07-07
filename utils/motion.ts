// SSR-safe reduced-motion check. For reactive UI use the useReducedMotion hook.
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
