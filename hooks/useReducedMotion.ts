"use client";

import { useMediaQuery } from "./useMediaQuery";

// Reactive prefers-reduced-motion. For imperative gates use prefersReducedMotion().
export function useReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
