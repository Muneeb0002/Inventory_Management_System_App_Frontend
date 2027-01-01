import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  Badge,
  BottomSheet,
  Card,
  EmptyState,
  SearchBar,
} from '@/components/ui';
import { useInventoryStore } from '@/store';
import { useAppTheme } from '@/theme';
import type { Product } from '@/types';

interface ProductPickerSheetProps {
  visible: boolean;
  onClose: () => void;
  selectedProductId: number | null;
  onSelect: (product: Product) => void;
  allowClear?: boolean;
  onClear?: () => void;
}

export function ProductPickerSheet({
  visible,
  onClose,
  selectedProductId,
  onSelect,
  allowClear = false,
  onClear,
}: ProductPickerSheetProps) {
  const { colors, radius, spacing, typography } = useAppTheme();
  const products = useInventoryStore((state) => state.products);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q) ||
        (p.sku ?? '').toLowerCase().includes(q),
    );
  }, [products, search]);

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Select Product"
      subtitle="Search by name, barcode, or SKU"
      scrollable>
      <View style={{ gap: spacing.md }}>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search product..."
        />

        {allowClear && onClear ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              onClear();
              onClose();
            }}
            style={({ pressed }) => [
              styles.clearRow,
              {
                backgroundColor:
                  selectedProductId === null
                    ? colors.primaryMuted
                    : colors.surfaceMuted,
                borderColor:
                  selectedProductId === null ? colors.primary : colors.border,
                borderRadius: radius.md,
                padding: spacing.md,
                opacity: pressed ? 0.85 : 1,
              },
            ]}>
            <Text style={[typography.bodyMedium, { color: colors.text }]}>
              All Products
            </Text>
            {selectedProductId === null ? (
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={colors.primary}
              />
            ) : null}
          </Pressable>
        ) : null}

        {filtered.length === 0 ? (
          <EmptyState
            icon="cube-outline"
            title="No matching products"
            description="Try a different name, barcode, or SKU."
          />
        ) : (
          <Card padded={false}>
            {filtered.map((product, index) => {
              const selected = product.id === selectedProductId;
              const isOut = product.currentStock === 0;
              const isLow = !isOut && product.currentStock <= product.minThreshold;
              const badgeVariant = isOut
                ? 'danger'
                : isLow
                  ? 'warning'
                  : 'success';
              const badgeLabel = isOut
                ? 'Out of Stock'
                : isLow
                  ? `Low: ${product.currentStock}`
                  : `Stock: ${product.currentStock}`;
              const hasDivider = index < filtered.length - 1;

              return (
                <Pressable
                  key={product.id}
                  accessibilityRole="button"
                  onPress={() => {
                    onSelect(product);
                    onClose();
                  }}
                  style={({ pressed }) => [
                    styles.itemRow,
                    {
                      paddingVertical: spacing.md,
                      paddingHorizontal: spacing.lg,
                      gap: spacing.sm,
                      backgroundColor: selected
                        ? colors.primaryMuted
                        : pressed
                          ? colors.surfaceMuted
                          : 'transparent',
                      borderBottomWidth: hasDivider
                        ? StyleSheet.hairlineWidth
                        : 0,
                      borderBottomColor: colors.border,
                    },
                  ]}>
                  <View style={styles.itemInfo}>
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
                  </View>

                  <Badge label={badgeLabel} variant={badgeVariant} />

                  {selected ? (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color={colors.primary}
                    />
                  ) : null}
                </Pressable>
              );
            })}
          </Card>
        )}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  clearRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemInfo: {
    flex: 1,
    gap: 2,
  },
});
