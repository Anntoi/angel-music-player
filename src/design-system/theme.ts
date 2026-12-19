import { colors, lightColors, typography, spacing, radii, motion } from './theme/index';

export const darkTheme = {
  colors,
  typography,
  spacing,
  radii,
  motion,
  isDark: true,
};

export const lightTheme = {
  colors: lightColors,
  typography,
  spacing,
  radii,
  motion,
  isDark: false,
};

export type Theme = typeof darkTheme | typeof lightTheme;
