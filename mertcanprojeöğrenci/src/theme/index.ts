import { lightColors, darkColors, ThemeColors } from './colors';

export interface Theme {
  dark: boolean;
  colors: ThemeColors;
  spacing: typeof spacing;
  borderRadius: typeof borderRadius;
  fontSize: typeof fontSize;
}

const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

const borderRadius = {
  sm: 6,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  xxxl: 34,
};

export const lightTheme: Theme = {
  dark: false,
  colors: lightColors,
  spacing,
  borderRadius,
  fontSize,
};

export const darkTheme: Theme = {
  dark: true,
  colors: darkColors,
  spacing,
  borderRadius,
  fontSize,
};

export { lightColors, darkColors };
export type { ThemeColors };
