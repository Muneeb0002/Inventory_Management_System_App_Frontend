import { StyleSheet, Text, View } from 'react-native';

import { Badge, Button, Card, CurrencyText } from '@/components/ui';
import { useAppTheme } from '@/theme';
import type { LowStockProduct } from '@/types';

interface LowStockCardProps {
  item: LowStockProduct;
  onPress: () => void;
  onRestock: () => void;
}

export function LowStockCard({ item, onPress, onRestock }: LowStockCardProps) {
  const { colors, radius, spacing, typography } = useAppTheme();

  const isOut = item.currentStock === 0;
  const fillPercent =
    item.minThreshold > 0
      ? Math.min(100, Math.round((item.currentStock / item.minThreshold) * 100))
      : 0;
  const meterColor = isOut ? colors.danger : colors.warning;

  return (
    <Card elevated onPress={onPress} style={{ gap: spacing.sm }}>
      <View style={[styles.row, { gap: spacing.sm }]}>
        <View style={styles.titleWrap}>
          <Text
            numberOfLines={1}
            style={[typography.bodyMedium, { color: colors.text }]}>
            {item.name}
          </Text>
          <Text
            numberOfLines={1}
            style={[typography.caption, { color: colors.textMuted }]}>
            {item.category.name} · {item.sku ?? item.barcode}
          </Text>
        </View>
        <Badge
          label={
            isOut
              ? 'Out of Stock'
              : `${item.currentStock} / ${item.minThreshold} left`
          }
          variant={isOut ? 'danger' : 'warning'}
        />
      </View>

      <View
        style={[
          styles.track,
          { backgroundColor: colors.surfaceMuted, borderRadius: radius.full },
        ]}>
        <View
          style={[
            styles.fill,
            {
              width: `${fillPercent}%`,
              backgroundColor: meterColor,
              borderRadius: radius.full,
            },
          ]}
        />
      </View>

      <View style={[styles.footer, { gap: spacing.sm }]}>
        <View style={styles.priceWrap}>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            Selling Price
          </Text>
          <CurrencyText amount={item.sellingPrice} size="sm" tone="default" />
        </View>
        <Button
          label="Restock"
          variant="primary"
          size="sm"
          icon="add-circle-outline"
          onPress={onRestock}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  titleWrap: {
    flex: 1,
    gap: 2,
  },
  track: {
    height: 6,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceWrap: {
    gap: 1,
  },
});
