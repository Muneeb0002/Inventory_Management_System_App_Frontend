import { useColorScheme } from '@/hooks/use-color-scheme';

import {
  type AppColors,
  darkColors,
  lightColors,
  radius,
  shadows,
  spacing,
  typography,
} from './tokens';

export interface AppTheme {
  colors: AppColors;
  spacing: typeof spacing;
  radius: typeof radius;
  shadows: typeof shadows;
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
    shadows,
    typography,
    isDark,
  };
}
