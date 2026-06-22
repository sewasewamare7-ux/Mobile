import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Design system tokens aligned with UI_DESIGN.html
export const DS = {
  // Brand colors
  primary: '#078930',
  primaryDark: '#056024',
  primaryLight: '#0CA63F',
  primary100: '#E4F5E9',
  primary50: '#F1FAF4',
  gold: '#E6A900',
  goldDark: '#B98600',
  gold100: '#FCF1D8',
  red: '#D42E1A',
  redDark: '#A82213',
  red100: '#FBE6E2',
  navy: '#0A1A2E',
  navy2: '#102844',
  navy3: '#16395C',
  // Neutrals
  bgApp: '#F7F8F6',
  bgCard: '#FFFFFF',
  bgSunken: '#F0F2F0',
  ink900: '#0E1B14',
  ink700: '#33403A',
  ink500: '#5B6B7A',
  ink400: '#7C8A93',
  ink300: '#A6B0B6',
  ink200: '#D8DEDA',
  ink100: '#E9EDEA',
  line: '#E2E6E2',
  lineStrong: '#CDD4CE',
};

// Color System — kept for backward compat but tokens now use DS
export const colors = {
  primary: {
    50: DS.primary50,
    100: DS.primary100,
    200: '#9DECD2',
    300: '#6FE0BE',
    400: '#45D1AA',
    500: DS.primaryLight,
    600: DS.primary,
    700: DS.primaryDark,
    800: '#0E5240',
    900: '#093A2C',
  },
  secondary: {
    50: '#E8FBF4',
    100: '#C5F5E4',
    200: '#9DECD2',
    300: '#6FE0BE',
    400: '#45D1AA',
    500: '#23BD96',
    600: '#1B9A78',
    700: '#14745A',
    800: '#0E5240',
    900: '#093A2C',
  },
  accent: {
    50: DS.gold100,
    100: DS.gold100,
    200: '#FCE59B',
    300: '#F9D873',
    400: '#F5C94B',
    500: DS.gold,
    600: DS.gold,
    700: DS.goldDark,
    800: '#785B0E',
    900: '#503D08',
  },
  success: {
    50: DS.primary50,
    100: DS.primary100,
    200: '#B1F1B9',
    300: '#85EA97',
    400: '#5DE179',
    500: DS.primaryLight,
    600: DS.primary,
    700: DS.primaryDark,
    800: '#126B26',
    900: '#0A4A1A',
  },
  warning: {
    50: DS.gold100,
    100: DS.gold100,
    200: '#F8E49B',
    300: '#F3D571',
    400: '#EEC347',
    500: DS.gold,
    600: DS.gold,
    700: DS.goldDark,
    800: '#88520E',
    900: '#683808',
  },
  error: {
    50: DS.red100,
    100: DS.red100,
    200: '#FBB1B9',
    300: '#F78DA1',
    400: '#F26B87',
    500: DS.red,
    600: DS.red,
    700: DS.redDark,
    800: '#92233B',
    900: '#71182E',
  },
  neutral: {
    0: '#FFFFFF',
    50: DS.bgApp,
    100: DS.ink100,
    200: DS.line,
    300: DS.ink200,
    400: DS.ink300,
    500: DS.ink400,
    600: DS.ink500,
    700: DS.ink700,
    800: DS.ink900,
    900: DS.ink900,
    1000: '#000000',
  },
};

export const typography = {
  fontFamily: {
    regular: 'System',
    medium: 'System',
    bold: 'System',
    light: 'System',
  },
  fontSize: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 17,
    lg: 20,
    xl: 24,
    '2xl': 26,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

export const spacing: Record<number, number> = {
  0: 0,
  0.5: 4,
  1: 8,
  1.5: 12,
  2: 16,
  2.5: 20,
  3: 24,
  3.5: 28,
  4: 32,
  5: 40,
  6: 48,
  7: 56,
  8: 64,
  9: 72,
  10: 80,
  12: 96,
  16: 128,
  20: 160,
  24: 192,
  32: 256,
};

export const borderRadius = {
  none: 0,
  sm: 10,
  base: 10,
  md: 14,
  lg: 20,
  xl: 28,
  '2xl': 28,
  '3xl': 32,
  full: 9999,
};

export const shadows = {
  none: {},
  sm: {
    shadowColor: DS.navy,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  base: {
    shadowColor: DS.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
  },
  md: {
    shadowColor: DS.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 4,
  },
  lg: {
    shadowColor: DS.navy,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.14,
    shadowRadius: 32,
    elevation: 8,
  },
  xl: {
    shadowColor: DS.navy,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 12,
  },
  green: {
    shadowColor: DS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.24,
    shadowRadius: 22,
    elevation: 6,
  },
  gold: {
    shadowColor: DS.gold,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 22,
    elevation: 6,
  },
};

export const breakpoints = {
  xs: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
};

export const layout = {
  screen: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  container: {
    maxWidth: 1280,
    paddingHorizontal: spacing[2],
  },
  header: {
    height: 56,
  },
  tabBar: {
    height: 64,
  },
  card: {
    padding: spacing[3],
    marginBottom: spacing[3],
  },
};

export const durations = {
  instant: 0,
  fast: 140,
  normal: 260,
  slow: 420,
  slower: 800,
};

export const zIndex = {
  base: 0,
  dropdown: 10,
  sticky: 20,
  fixed: 30,
  modal: 40,
  popover: 50,
  tooltip: 60,
  toast: 70,
  overlay: 80,
};

export const theme = {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  breakpoints,
  layout,
  durations,
  zIndex,
  DS,
};

export type Theme = typeof theme;
