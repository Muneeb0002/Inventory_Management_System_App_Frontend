import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { Badge, Card, CurrencyText } from '@/components/ui';
import { useAppTheme } from '@/theme';
import type { Product } from '@/types';
import { formatCurrency } from '@/utils';

interface ProductCardProps {
  product: Product;
  showCost?: boolean;
  onPress: () => void;
}

export function ProductCard({
  product,
  showCost = false,
  onPress,
}: ProductCardProps) {
  const { colors, radius, spacing, typography } = useAppTheme();

  const isOut = product.currentStock === 0;
  const isLow = !isOut && product.currentStock <= product.minThreshold;
  const stockLabel = isOut
    ? 'Out of Stock'
    : isLow
      ? `Low: ${product.currentStock}`
      : `In Stock: ${product.currentStock}`;
  const stockVariant = isOut ? 'danger' : isLow ? 'warning' : 'success';

  return (
    <Card elevated onPress={onPress} style={[styles.card, { gap: spacing.md }]}>
      {product.imageUrl ? (
        <Image
          source={{ uri: product.imageUrl }}
          contentFit="cover"
          style={[
            styles.thumb,
            { borderRadius: radius.sm, backgroundColor: colors.surfaceMuted },
          ]}
        />
      ) : (
        <View
          style={[
            styles.thumb,
            styles.thumbPlaceholder,
            {
              backgroundColor: colors.surfaceMuted,
              borderRadius: radius.sm,
            },
          ]}>
          <Ionicons name="cube-outline" size={24} color={colors.textMuted} />
        </View>
      )}

      <View style={styles.body}>
        <Text
          numberOfLines={1}
          style={[typography.bodyMedium, { color: colors.text }]}>
          {product.name}
        </Text>
        <Text
          numberOfLines={1}
          style={[typography.caption, { color: colors.textMuted }]}>
          {product.category?.name ?? 'Uncategorized'} ·{' '}
          {product.sku ?? product.barcode}
        </Text>
        <View style={styles.badgeWrap}>
          <Badge label={stockLabel} variant={stockVariant} />
        </View>
      </View>

      <View style={styles.priceCol}>
        <CurrencyText amount={product.sellingPrice} size="md" tone="primary" />
        {showCost ? (
          <Text
            style={[
              typography.caption,
              styles.tabular,
              { color: colors.textMuted },
            ]}>
            Cost {formatCurrency(product.purchaseCost)}
          </Text>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  thumb: {
    width: 60,
    height: 60,
  },
  thumbPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 3,
  },
  badgeWrap: {
    marginTop: 2,
  },
  priceCol: {
    alignItems: 'flex-end',
    gap: 2,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
