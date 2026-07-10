// Animations always play (desktop and mobile alike), so this intentionally
// reports false regardless of the device's reduced-motion preference.
export function prefersReducedMotion(): boolean {
  return false;
}
