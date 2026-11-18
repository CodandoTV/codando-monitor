/** Geometry and drag constants for the resizable issues/releases row. */
export const SPLIT_HANDLE = 14;
export const SPLIT_STACK_BELOW = 760;
export const SPLIT_MIN_ISSUES = 340;
export const SPLIT_MIN_RELEASES = 300;
export const SPLIT_DEFAULT = 0.5;
export const SPLIT_STEP = 0.02;

/** Clamp the issues share of the split row so both cards keep their minimum width. */
export function clampRatio(value, width) {
  if (!Number.isFinite(width) || width <= 0) return SPLIT_DEFAULT;
  const lower = Math.max(SPLIT_MIN_ISSUES / width, 0.25);
  const upper = Math.min(1 - (SPLIT_MIN_RELEASES + SPLIT_HANDLE) / width, 0.8);
  if (lower > upper) return SPLIT_DEFAULT;
  return Math.min(Math.max(value, lower), upper);
}
