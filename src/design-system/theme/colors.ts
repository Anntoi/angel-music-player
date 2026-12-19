export const colors = {
  background: {
    primary: '#000000',
    secondary: '#1C1C1E',
  },
  surface: {
    default: '#1C1C1E',
    elevated: '#2C2C2E',
    selected: '#3A3A3C',
  },
  text: {
    primary: '#FFFFFF',
    secondary: '#EBEBF5',
    tertiary: '#8E8E93',
  },
  border: {
    default: '#38383A',
  },
  brand: {
    primary: '#0A84FF',
    secondary: '#5E5CE6',
    glow: '#64D2FF',
  },
  success: '#30D158',
  warning: '#FFD60A',
  error: '#FF453A',
  overlay: '#00000099',
} as const;

export type Colors = typeof colors;

export const lightColors = {
  background: {
    primary: '#F2F2F7',
    secondary: '#FFFFFF',
  },
  surface: {
    default: '#FFFFFF',
    elevated: '#FFFFFF',
    selected: '#E5E5EA',
  },
  text: {
    primary: '#000000',
    secondary: '#3C3C43',
    tertiary: '#8E8E93',
  },
  border: {
    default: '#D1D1D6',
  },
  brand: {
    primary: '#007AFF',
    secondary: '#5856D6',
    glow: '#5AC8FA',
  },
  success: '#34C759',
  warning: '#FFCC00',
  error: '#FF3B30',
  overlay: '#00000099',
} as const;
