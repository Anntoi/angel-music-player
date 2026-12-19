export const motion = {
  fast: 120,
  standard: 220,
  slow: 360,
  ambient: [6000, 12000],
} as const;

export type Motion = typeof motion;
