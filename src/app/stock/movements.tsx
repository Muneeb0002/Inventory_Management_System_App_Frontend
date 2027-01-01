import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AdminGuard } from '@/components/auth';
import {
  BillPreviewModal,
  MovementCard,
  ProductPickerSheet,
} from '@/components/stock';
import {
  Button,
  Card,
  ChipGroup,
  EmptyState,
  Screen,
  SectionHeader,
} from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useInventoryStore } from '@/store';
import { useAppTheme } from '@/theme';
import type { StockMovement, StockMovementType } from '@/types';

type TypeFilter = 'ALL' | StockMovementType;

export default function StockMovementsScreen() {
  const { colors, radius, spacing, typography } = useAppTheme();
  const movements = useInventoryStore((state) => state.movements);
  const products = useInventoryStore((state) => state.products);

  const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL');
  const [productFilterId, setProductFilterId] = useState<number | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [previewMovement, setPreviewMovement] = useState<StockMovement | null>(
    null,
  );

  const productScoped = useMemo(() => {
    if (productFilterId === null) return movements;
    return movements.filter((m) => m.productId === productFilterId);
  }, [movements, productFilterId]);

  const counts = useMemo(() => {
    let inCount = 0;
    let outCount = 0;
    let adjCount = 0;
    for (const m of productScoped) {
      if (m.type === 'IN') inCount++;
      else if (m.type === 'OUT') outCount++;
      else adjCount++;
    }
    return { inCount, outCount, adjCount };
  }, [productScoped]);

  const filteredMovements = useMemo(() => {
    if (typeFilter === 'ALL') return productScoped;
    return productScoped.filter((m) => m.type === typeFilter);
  }, [productScoped, typeFilter]);

  const selectedProduct = products.find((p) => p.id === productFilterId);

  return (
    <AdminGuard>
      <Screen scroll edges={['left', 'right', 'bottom']}>
        <View style={[styles.stack, { gap: spacing.lg }]}>
          <View style={[styles.metricsRow, { gap: spacing.sm }]}>
            <Card elevated style={styles.metricCard}>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                IN
              </Text>
              <Text
                style={[
                  typography.title,
                  styles.tabular,
                  { color: colors.success },
                ]}>
                {counts.inCount}
              </Text>
            </Card>
            <Card elevated style={styles.metricCard}>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                OUT
              </Text>
              <Text
                style={[
                  typography.title,
                  styles.tabular,
                  { color: colors.info },
                ]}>
                {counts.outCount}
              </Text>
            </Card>
            <Card elevated style={styles.metricCard}>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                ADJUST
              </Text>
              <Text
                style={[
                  typography.title,
                  styles.tabular,
                  { color: colors.warning },
                ]}>
                {counts.adjCount}
              </Text>
            </Card>
          </View>

          <View style={{ gap: spacing.sm }}>
            <ChipGroup<TypeFilter>
              selectedId={typeFilter}
              onSelect={setTypeFilter}
              items={[
                { id: 'ALL', label: 'All', count: productScoped.length },
                { id: 'IN', label: 'IN', count: counts.inCount },
                { id: 'OUT', label: 'OUT', count: counts.outCount },
                {
                  id: 'ADJUSTMENT',
                  label: 'ADJUSTMENT',
                  count: counts.adjCount,
                },
              ]}
            />

            <Pressable
              accessibilityRole="button"
              onPress={() => setPickerOpen(true)}
              style={({ pressed }) => [
                styles.filterBar,
                {
                  backgroundColor: colors.surface,
                  borderColor: productFilterId
                    ? colors.primary
                    : colors.border,
                  borderRadius: radius.md,
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.md,
                  gap: spacing.sm,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}>
              <Ionicons
                name="cube-outline"
                size={18}
                color={productFilterId ? colors.primary : colors.textMuted}
              />
              <Text
                numberOfLines={1}
                style={[
                  typography.bodyMedium,
                  styles.filterText,
                  { color: colors.text },
                ]}>
                Product: {selectedProduct ? selectedProduct.name : 'All Products'}
              </Text>
              {productFilterId !== null ? (
                <Pressable
                  accessibilityRole="button"
                  hitSlop={8}
                  onPress={() => setProductFilterId(null)}>
                  <Ionicons
                    name="close-circle"
                    size={18}
                    color={colors.textMuted}
                  />
                </Pressable>
              ) : (
                <Ionicons
                  name="chevron-down"
                  size={18}
                  color={colors.textMuted}
                />
              )}
            </Pressable>

            <View style={[styles.btnRow, { gap: spacing.sm }]}>
              <Button
                label="Stock In"
                variant="primary"
                size="sm"
                icon="add-circle-outline"
                onPress={() => router.push(ROUTES.STOCK_IN)}
                style={styles.flex}
              />
              <Button
                label="Adjust Stock"
                variant="outline"
                size="sm"
                icon="remove-circle-outline"
                onPress={() => router.push(ROUTES.STOCK_ADJUST)}
                style={styles.flex}
              />
            </View>
          </View>

          <View style={{ gap: spacing.sm }}>
            <SectionHeader
              title="Audit Log"
              subtitle={`${filteredMovements.length} ${
                filteredMovements.length === 1 ? 'entry' : 'entries'
              }`}
            />

            {filteredMovements.length === 0 ? (
              <Card>
                <EmptyState
                  icon="swap-vertical-outline"
                  title="No stock movements"
                  description="No movements match your current filters."
                  actionLabel={
                    productFilterId !== null || typeFilter !== 'ALL'
                      ? 'Clear Filters'
                      : undefined
                  }
                  onAction={
                    productFilterId !== null || typeFilter !== 'ALL'
                      ? () => {
                          setTypeFilter('ALL');
                          setProductFilterId(null);
                        }
                      : undefined
                  }
                />
              </Card>
            ) : (
              <View style={{ gap: spacing.sm }}>
                {filteredMovements.map((movement) => (
                  <MovementCard
                    key={movement.id}
                    movement={movement}
                    onPressProduct={(pid) =>
                      router.push(ROUTES.productDetail(pid))
                    }
                    onPreviewBill={setPreviewMovement}
                  />
                ))}
              </View>
            )}
          </View>
        </View>

        <ProductPickerSheet
          visible={pickerOpen}
          onClose={() => setPickerOpen(false)}
          selectedProductId={productFilterId}
          onSelect={(product) => setProductFilterId(product.id)}
          allowClear
          onClear={() => setProductFilterId(null)}
        />

        <BillPreviewModal
          movement={previewMovement}
          onClose={() => setPreviewMovement(null)}
        />
      </Screen>
    </AdminGuard>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  stack: {
    flex: 1,
  },
  metricsRow: {
    flexDirection: 'row',
  },
  metricCard: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: 12,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  filterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  filterText: {
    flex: 1,
  },
  btnRow: {
    flexDirection: 'row',
  },
});
