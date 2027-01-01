import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useAppTheme } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface ChipProps {
  label: string;
  selected?: boolean;
  count?: number;
  icon?: IconName;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

export function Chip({
  label,
  selected = false,
  count,
  icon,
  onPress,
  style,
}: ChipProps) {
  const { colors, radius, spacing } = useAppTheme();

  const bg = selected ? colors.primary : colors.surface;
  const borderColor = selected ? colors.primary : colors.border;
  const textColor = selected ? colors.primaryText : colors.textSecondary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: bg,
          borderColor,
          borderRadius: radius.full,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          gap: spacing.xs + 2,
          opacity: pressed ? 0.8 : 1,
        },
        style,
      ]}>
      {icon ? <Ionicons name={icon} size={15} color={textColor} /> : null}
      <Text style={[styles.label, { color: textColor }]}>{label}</Text>
      {count !== undefined ? (
        <View
          style={[
            styles.countBadge,
            {
              backgroundColor: selected
                ? 'rgba(255,255,255,0.22)'
                : colors.surfaceMuted,
              borderRadius: radius.full,
            },
          ]}>
          <Text style={[styles.countText, { color: textColor }]}>{count}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

export interface ChipGroupItem<T extends string | number> {
  id: T;
  label: string;
  count?: number;
  icon?: IconName;
}

interface ChipGroupProps<T extends string | number> {
  items: ChipGroupItem<T>[];
  selectedId: T;
  onSelect: (id: T) => void;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
}

export function ChipGroup<T extends string | number>({
  items,
  selectedId,
  onSelect,
  style,
  contentContainerStyle,
}: ChipGroupProps<T>) {
  const { spacing } = useAppTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={style}
      contentContainerStyle={[{ gap: spacing.sm }, contentContainerStyle]}>
      {items.map((item) => (
        <Chip
          key={String(item.id)}
          label={item.label}
          count={item.count}
          icon={item.icon}
          selected={item.id === selectedId}
          onPress={() => onSelect(item.id)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    minHeight: 36,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  countBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    minWidth: 20,
    alignItems: 'center',
  },
  countText: {
    fontSize: 11,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
