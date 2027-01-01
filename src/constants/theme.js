import { Platform } from 'react-native';

export const Colors = {
  // Brand & Primary
  primary: '#1E40AF',       // Deep Cobalt Blue
  primaryBright: '#2563EB', // Vibrant Action Blue
  primaryLight: '#EFF6FF',  // Soft Blue Tint
  primaryBorder: '#BFDBFE',

  // Accent
  indigo: '#4F46E5',
  indigoLight: '#EEF2FF',

  // Neutrals & Surfaces
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F5F9',
  surfaceElevated: '#FFFFFF',
  border: '#E2E8F0',
  borderLight: '#F1F5F9',

  // Typography
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  textLight: '#94A3B8',

  // Semantic
  success: '#15803D',
  successBright: '#16A34A',
  successLight: '#DCFCE7',
  successBorder: '#BBF7D0',

  warning: '#B45309',
  warningBright: '#D97706',
  warningLight: '#FEF3C7',
  warningBorder: '#FDE68A',

  danger: '#B91C1C',
  dangerBright: '#DC2626',
  dangerLight: '#FEE2E2',
  dangerBorder: '#FECACA',

  white: '#FFFFFF',
  black: '#000000',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const Radius = {
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
};

export const Shadows = {
  sm: Platform.select({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 3,
    },
    android: {
      elevation: 2,
    },
    default: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 3,
    },
  }),
  md: Platform.select({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
    },
    android: {
      elevation: 4,
    },
    default: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
    },
  }),
};

export const Typography = {
  h1: { fontSize: 26, fontWeight: '700', color: Colors.textPrimary, letterSpacing: -0.5 },
  h2: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary, letterSpacing: -0.3 },
  h3: { fontSize: 16, fontWeight: '600', color: Colors.textPrimary },
  body: { fontSize: 14, fontWeight: '400', color: Colors.textPrimary },
  bodyMedium: { fontSize: 14, fontWeight: '500', color: Colors.textPrimary },
  caption: { fontSize: 12, fontWeight: '500', color: Colors.textMuted },
  small: { fontSize: 11, fontWeight: '600', color: Colors.textMuted },
};
