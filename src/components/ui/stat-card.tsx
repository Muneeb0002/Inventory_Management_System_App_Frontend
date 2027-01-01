import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useAppTheme } from '@/theme';

import { Card } from './card';

type IconName = ComponentProps<typeof Ionicons>['name'];

export type StatCardTone =
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

interface StatCardProps {
  label: string;
  value: string;
  caption?: string;
  icon: IconName;
  tone?: StatCardTone;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function StatCard({
  label,
  value,
  caption,
  icon,
  tone = 'primary',
  onPress,
  style,
}: StatCardProps) {
  const { colors, radius, spacing, typography } = useAppTheme();

  const palette = {
    primary: { bg: colors.primaryMuted, fg: colors.primary },
    success: { bg: colors.successBg, fg: colors.success },
    warning: { bg: colors.warningBg, fg: colors.warning },
    danger: { bg: colors.dangerBg, fg: colors.danger },
    info: { bg: colors.infoBg, fg: colors.info },
  }[tone];

  return (
    <Card
      elevated
      onPress={onPress}
      style={[styles.card, { gap: spacing.sm }, style]}>
      <View style={styles.topRow}>
        <View
          style={[
            styles.iconCircle,
            { backgroundColor: palette.bg, borderRadius: radius.sm },
          ]}>
          <Ionicons name={icon} size={18} color={palette.fg} />
        </View>
        {onPress ? (
          <Ionicons
            name="arrow-forward"
            size={16}
            color={colors.textMuted}
          />
        ) : null}
      </View>

      <View style={{ gap: 2 }}>
        <Text
          numberOfLines={1}
          style={[typography.caption, { color: colors.textSecondary }]}>
          {label}
        </Text>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[styles.value, { color: colors.text }]}>
          {value}
        </Text>
        {caption ? (
          <Text
            numberOfLines={1}
            style={[typography.caption, { color: colors.textMuted }]}>
            {caption}
          </Text>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconCircle: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
