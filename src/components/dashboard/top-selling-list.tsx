import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card, CurrencyText, EmptyState } from '@/components/ui';
import { useAppTheme } from '@/theme';
import type { TopSellingItem } from '@/types';

interface TopSellingListProps {
  items: TopSellingItem[];
  onItemPress: (productId: number) => void;
  onOpenPos: () => void;
}

export function TopSellingList({
  items,
  onItemPress,
  onOpenPos,
}: TopSellingListProps) {
  const { colors, radius, spacing, typography } = useAppTheme();

  if (items.length === 0) {
    return (
      <Card>
        <EmptyState
          icon="bar-chart-outline"
          title="No sales recorded today"
          description="Completed POS invoices will appear here automatically."
          actionLabel="Open POS"
          onAction={onOpenPos}
        />
      </Card>
    );
  }

  return (
    <Card elevated padded={false}>
      {items.map((item, index) => {
        const isTop = index === 0;
        const hasDivider = index < items.length - 1;

        return (
          <Pressable
            key={item.productId}
            accessibilityRole="button"
            onPress={() => onItemPress(item.productId)}
            style={({ pressed }) => [
              styles.row,
              {
                paddingVertical: spacing.md,
                paddingHorizontal: spacing.lg,
                gap: spacing.md,
                backgroundColor: pressed ? colors.surfaceMuted : 'transparent',
                borderBottomWidth: hasDivider ? StyleSheet.hairlineWidth : 0,
                borderBottomColor: colors.border,
              },
            ]}>
            <View
              style={[
                styles.rankPill,
                {
                  backgroundColor: isTop
                    ? colors.primaryMuted
                    : colors.surfaceMuted,
                  borderRadius: radius.sm,
                },
              ]}>
              <Text
                style={[
                  typography.label,
                  styles.tabular,
                  {
                    color: isTop ? colors.primary : colors.textSecondary,
                  },
                ]}>
                #{index + 1}
              </Text>
            </View>

            <View style={styles.info}>
              <Text
                numberOfLines={1}
                style={[typography.bodyMedium, { color: colors.text }]}>
                {item.name}
              </Text>
              <Text
                numberOfLines={1}
                style={[typography.caption, { color: colors.textMuted }]}>
                {item.barcode}
              </Text>
            </View>

            <View style={styles.metrics}>
              <CurrencyText amount={item.revenue} size="sm" tone="primary" />
              <Text
                style={[
                  typography.caption,
                  styles.tabular,
                  { color: colors.textSecondary },
                ]}>
                {item.quantitySold} sold
              </Text>
            </View>
          </Pressable>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rankPill: {
    minWidth: 34,
    height: 34,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    gap: 2,
  },
  metrics: {
    alignItems: 'flex-end',
    gap: 2,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
