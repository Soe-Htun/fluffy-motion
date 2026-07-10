"use client";

// Animations always play (desktop and mobile alike), so this intentionally
// reports false regardless of the device's reduced-motion preference.
export function useReducedMotion(): boolean {
  return false;
}
