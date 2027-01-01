import { Platform, type ViewStyle } from 'react-native';

export const lightColors = {
  primary: '#0B57D0',
  primaryMuted: '#E8F0FE',
  primaryText: '#FFFFFF',

  background: '#F7F9FC',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F5F9',
  border: '#E2E8F0',

  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',

  success: '#15803D',
  successBg: '#DCFCE7',
  warning: '#B45309',
  warningBg: '#FEF3C7',
  danger: '#B91C1C',
  dangerBg: '#FEE2E2',
  info: '#1D4ED8',
  infoBg: '#DBEAFE',

  overlay: 'rgba(15, 23, 42, 0.5)',

  tabBar: '#FFFFFF',
  tabBarBorder: '#E2E8F0',
} as const;

export const darkColors = {
  primary: '#3B82F6',
  primaryMuted: '#1E3A8A',
  primaryText: '#FFFFFF',

  background: '#0B1120',
  surface: '#111827',
  surfaceMuted: '#1E293B',
  border: '#334155',

  text: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',

  success: '#4ADE80',
  successBg: '#14532D',
  warning: '#FBBF24',
  warningBg: '#78350F',
  danger: '#F87171',
  dangerBg: '#7F1D1D',
  info: '#60A5FA',
  infoBg: '#1E3A8A',

  overlay: 'rgba(2, 6, 23, 0.72)',

  tabBar: '#0F172A',
  tabBarBorder: '#1E293B',
} as const;

export interface AppColors {
  primary: string;
  primaryMuted: string;
  primaryText: string;
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  success: string;
  successBg: string;
  warning: string;
  warningBg: string;
  danger: string;
  dangerBg: string;
  info: string;
  infoBg: string;
  overlay: string;
  tabBar: string;
  tabBarBorder: string;
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 999,
} as const;

export const shadows: Record<'sm' | 'md', ViewStyle> = {
  sm: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 4,
    },
    android: {
      elevation: 2,
    },
    default: {
      boxShadow: '0px 1px 4px rgba(15, 23, 42, 0.08)',
    },
  }),
  md: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#0B57D0',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.14,
      shadowRadius: 12,
    },
    android: {
      elevation: 5,
    },
    default: {
      boxShadow: '0px 4px 14px rgba(15, 23, 42, 0.14)',
    },
  }),
};

export const typography = {
  display: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700' as const,
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700' as const,
  },
  heading: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600' as const,
  },
  body: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '400' as const,
  },
  bodyMedium: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '500' as const,
  },
  label: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600' as const,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400' as const,
  },
} as const;
