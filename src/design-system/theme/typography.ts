export const typography = {
  displayLarge: {
    fontSize: 32,
    fontWeight: '700' as const,
    lineHeight: 38,
  },
  heading1: {
    fontSize: 26,
    fontWeight: '700' as const,
    lineHeight: 32,
  },
  heading2: {
    fontSize: 21,
    fontWeight: '700' as const,
    lineHeight: 27,
  },
  heading3: {
    fontSize: 17,
    fontWeight: '700' as const,
    lineHeight: 22,
  },
  bodyLarge: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 23,
  },
  body: {
    fontSize: 15,
    fontWeight: '400' as const,
    lineHeight: 21,
  },
  bodyStrong: {
    fontSize: 15,
    fontWeight: '600' as const,
    lineHeight: 21,
  },
  caption: {
    fontSize: 13,
    fontWeight: '500' as const,
    lineHeight: 17,
  },
  micro: {
    fontSize: 11,
    fontWeight: '600' as const,
    lineHeight: 14,
  },
} as const;

export type Typography = typeof typography;
