import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '@/theme';

import { Badge, type BadgeVariant } from './badge';

type IconName = ComponentProps<typeof Ionicons>['name'];

export type ListItemIconTone =
  | 'default'
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

interface ListItemProps {
  title: string;
  subtitle?: string;
  icon?: IconName;
  iconTone?: ListItemIconTone;
  badgeLabel?: string;
  badgeVariant?: BadgeVariant;
  trailingText?: string;
  trailing?: ReactNode;
  showChevron?: boolean;
  danger?: boolean;
  onPress?: () => void;
  showDivider?: boolean;
}

export function ListItem({
  title,
  subtitle,
  icon,
  iconTone = 'default',
  badgeLabel,
  badgeVariant = 'default',
  trailingText,
  trailing,
  showChevron = false,
  danger = false,
  onPress,
  showDivider = false,
}: ListItemProps) {
  const { colors, radius, spacing, typography } = useAppTheme();

  const effectiveTone: ListItemIconTone = danger ? 'danger' : iconTone;
  const iconPalette = {
    default: { bg: colors.surfaceMuted, fg: colors.textSecondary },
    primary: { bg: colors.primaryMuted, fg: colors.primary },
    success: { bg: colors.successBg, fg: colors.success },
    warning: { bg: colors.warningBg, fg: colors.warning },
    danger: { bg: colors.dangerBg, fg: colors.danger },
    info: { bg: colors.infoBg, fg: colors.info },
  }[effectiveTone];

  const content = (
    <View
      style={[
        styles.row,
        {
          paddingVertical: spacing.md,
          paddingHorizontal: spacing.lg,
          gap: spacing.md,
          borderBottomWidth: showDivider ? StyleSheet.hairlineWidth : 0,
          borderBottomColor: colors.border,
        },
      ]}>
      {icon ? (
        <View
          style={[
            styles.iconBox,
            {
              backgroundColor: iconPalette.bg,
              borderRadius: radius.sm,
            },
          ]}>
          <Ionicons name={icon} size={20} color={iconPalette.fg} />
        </View>
      ) : null}

      <View style={styles.body}>
        <Text
          numberOfLines={1}
          style={[
            typography.bodyMedium,
            { color: danger ? colors.danger : colors.text },
          ]}>
          {title}
        </Text>
        {subtitle ? (
          <Text
            numberOfLines={2}
            style={[typography.caption, { color: colors.textMuted }]}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      {badgeLabel ? <Badge label={badgeLabel} variant={badgeVariant} /> : null}
      {trailingText ? (
        <Text
          style={[
            typography.label,
            styles.tabular,
            { color: colors.textSecondary },
          ]}>
          {trailingText}
        </Text>
      ) : null}
      {trailing}
      {showChevron ? (
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      ) : null}
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => ({
          backgroundColor: pressed ? colors.surfaceMuted : 'transparent',
        })}>
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 54,
  },
  iconBox: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 2,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
