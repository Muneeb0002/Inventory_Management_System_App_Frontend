import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ToastConfig, ToastConfigParams } from 'react-native-toast-message';

import { useAppTheme } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];
type BannerVariant = 'success' | 'error' | 'info' | 'warning';

interface ToastBannerProps {
  variant: BannerVariant;
  params: ToastConfigParams<unknown>;
}

const ICON_MAP: Record<BannerVariant, IconName> = {
  success: 'checkmark-circle',
  error: 'alert-circle',
  info: 'information-circle',
  warning: 'warning',
};

function ToastBanner({ variant, params }: ToastBannerProps) {
  const { colors, radius, shadows, spacing, typography } = useAppTheme();

  const accent = {
    success: colors.success,
    error: colors.danger,
    info: colors.info,
    warning: colors.warning,
  }[variant];

  return (
    <Pressable
      onPress={params.onPress}
      style={[
        styles.container,
        shadows.md,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderLeftColor: accent,
          borderRadius: radius.md,
          paddingVertical: spacing.md,
          paddingHorizontal: spacing.md,
          gap: spacing.sm,
        },
      ]}>
      <Ionicons name={ICON_MAP[variant]} size={22} color={accent} />
      <View style={styles.textWrap}>
        {params.text1 ? (
          <Text
            numberOfLines={1}
            style={[typography.label, { color: colors.text }]}>
            {params.text1}
          </Text>
        ) : null}
        {params.text2 ? (
          <Text
            numberOfLines={2}
            style={[typography.caption, { color: colors.textSecondary }]}>
            {params.text2}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

export const toastConfig: ToastConfig = {
  success: (params) => <ToastBanner variant="success" params={params} />,
  error: (params) => <ToastBanner variant="error" params={params} />,
  info: (params) => <ToastBanner variant="info" params={params} />,
  warning: (params) => <ToastBanner variant="warning" params={params} />,
};

const styles = StyleSheet.create({
  container: {
    width: '92%',
    maxWidth: 460,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderLeftWidth: 4,
  },
  textWrap: {
    flex: 1,
    gap: 2,
  },
});
