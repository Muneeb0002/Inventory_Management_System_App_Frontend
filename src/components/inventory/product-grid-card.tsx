import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '@/theme';
import type { Product } from '@/types';
import { parseDecimal } from '@/utils';

interface ProductGridCardProps {
  product: Product;
  index: number;
  onPress: () => void;
}

export function ProductGridCard({
  product,
  index,
  onPress,
}: ProductGridCardProps) {
  const { colors, radius, shadows, spacing, typography } = useAppTheme();

  const isOut = product.currentStock === 0;
  const isLow = !isOut && product.currentStock <= product.minThreshold;
  const stockColor = isOut
    ? colors.danger
    : isLow
      ? colors.warning
      : colors.success;
  const stockText = isOut
    ? 'Out of stock'
    : isLow
      ? `Low: ${product.currentStock}`
      : `Stock: ${product.currentStock}`;
  const priceDisplay = parseDecimal(product.sellingPrice).toFixed(0);
  const codeLabel = `#${String(index + 1).padStart(2, '0')}`;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        shadows.sm,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.lg,
          padding: spacing.md,
          gap: spacing.xs + 2,
          opacity: pressed ? 0.88 : 1,
        },
      ]}>
      <View style={styles.topRow}>
        <Text
          style={[
            typography.caption,
            styles.tabular,
            { color: colors.textMuted, fontWeight: '600' },
          ]}>
          {codeLabel}
        </Text>
        <Text
          style={[
            typography.label,
            styles.tabular,
            { color: colors.text },
          ]}>
          Rs. {priceDisplay}
        </Text>
      </View>

      <View style={styles.imageArea}>
        {product.imageUrl ? (
          <Image
            source={{ uri: product.imageUrl }}
            contentFit="contain"
            style={styles.image}
          />
        ) : (
          <View
            style={[
              styles.iconPlaceholder,
              {
                backgroundColor: colors.primaryMuted,
                borderRadius: radius.md,
              },
            ]}>
            <Ionicons name="cube-outline" size={32} color={colors.primary} />
          </View>
        )}
      </View>

      <Text
        numberOfLines={1}
        style={[
          typography.label,
          styles.name,
          { color: colors.text },
        ]}>
        {product.name}
      </Text>

      <View style={styles.meta}>
        <Text
          numberOfLines={1}
          style={[
            styles.micro,
            styles.tabular,
            { color: colors.textMuted },
          ]}>
          Code: {product.barcode}
        </Text>
        <View style={styles.bottomRow}>
          <Text
            numberOfLines={1}
            style={[styles.micro, { color: colors.textSecondary, flex: 1 }]}>
            {product.category?.name ?? 'General'}
          </Text>
          <Text
            style={[
              styles.micro,
              styles.tabular,
              { color: stockColor, fontWeight: '700' },
            ]}>
            {stockText}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    width: '100%',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  imageArea: {
    height: 78,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  iconPlaceholder: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    textAlign: 'center',
  },
  meta: {
    gap: 2,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  micro: {
    fontSize: 10.5,
    lineHeight: 14,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
