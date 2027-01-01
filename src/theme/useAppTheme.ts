import { useColorScheme } from '@/hooks/use-color-scheme';

import {
  type AppColors,
  darkColors,
  lightColors,
  radius,
  spacing,
  typography,
} from './tokens';

export interface AppTheme {
  colors: AppColors;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  isDark: boolean;
}

export function useAppTheme(): AppTheme {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  return {
    colors: isDark ? darkColors : lightColors,
    spacing,
    radius,
    typography,
    isDark,
  };
}
