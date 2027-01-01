import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  Screen,
} from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useAuthStore, useInventoryStore } from '@/store';
import { useAppTheme } from '@/theme';
import {
  canManageCatalog,
  canManageStock,
  formatCurrency,
  parseDecimal,
  showToast,
} from '@/utils';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, radius, shadows, spacing, typography } = useAppTheme();
  const insets = useSafeAreaInsets();

  const user = useAuthStore((state) => state.user);
  const products = useInventoryStore((state) => state.products);
  const stockIn = useInventoryStore((state) => state.stockIn);
  const deleteProduct = useInventoryStore((state) => state.deleteProduct);

  const [quickAddQty, setQuickAddQty] = useState(0);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const product = products.find((p) => p.id === Number(id));

  if (!product) {
    return (
      <Screen edges={['top', 'left', 'right', 'bottom']}>
        <EmptyState
          icon="cube-outline"
          title="Product Not Found"
          description="This product may have been removed or the ID is invalid."
          actionLabel="Go Back"
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  const manageCatalog = canManageCatalog(user);
  const manageStock = canManageStock(user);

  const isOut = product.currentStock === 0;
  const isLow = !isOut && product.currentStock <= product.minThreshold;
  const stockVariant = isOut ? 'danger' : isLow ? 'warning' : 'success';
  const stockLabel = isOut
    ? 'Out of Stock'
    : isLow
      ? 'Low Stock'
      : 'In Stock';

  const costNum = parseDecimal(product.purchaseCost);
  const priceNum = parseDecimal(product.sellingPrice);
  const unitProfit = priceNum - costNum;
  const marginPct =
    priceNum > 0 ? Math.round((unitProfit / priceNum) * 100) : 0;

  const handleQuickSave = () => {
    if (!user || quickAddQty <= 0) return;
    const result = stockIn(
      {
        productId: product.id,
        quantity: quickAddQty,
        note: 'Quick stock count',
      },
      user,
    );
    if (!result.ok) {
      showToast.error('Update Failed', result.error);
      return;
    }
    showToast.success(
      'Stock Updated',
      `+${quickAddQty} ${product.name} (Now: ${result.data.product.currentStock})`,
    );
    setQuickAddQty(0);
  };

  const handleDeleteConfirm = () => {
    setDeleteOpen(false);
    const result = deleteProduct(product.id);
    if (!result.ok) {
      showToast.error('Cannot Delete Product', result.error);
      return;
    }
    showToast.success('Product Deleted', product.name);
    router.back();
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.surface }]}>
      <StatusBar style="light" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: Math.max(insets.bottom, spacing.lg) + spacing.lg,
        }}>
        {/* Tall Curved Cobalt Blue Showcase Hero */}
        <View
          style={[
            styles.hero,
            {
              backgroundColor: colors.primary,
              paddingTop: insets.top + spacing.sm,
              paddingHorizontal: spacing.lg,
              paddingBottom: spacing.xl,
            },
          ]}>
          {/* Top Bar */}
          <View style={styles.heroHeader}>
            <Pressable
              accessibilityRole="button"
              hitSlop={10}
              onPress={() => router.back()}
              style={({ pressed }) => [
                styles.backBtn,
                { opacity: pressed ? 0.7 : 1 },
              ]}>
              <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
              <Text style={[typography.heading, styles.heroTitle]}>
                Product Detail
              </Text>
            </Pressable>

            {manageCatalog ? (
              <View style={[styles.heroActions, { gap: spacing.sm }]}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Edit product"
                  onPress={() => router.push(ROUTES.productEdit(product.id))}
                  style={({ pressed }) => [
                    styles.circleBtn,
                    { opacity: pressed ? 0.8 : 1 },
                  ]}>
                  <Ionicons
                    name="create-outline"
                    size={18}
                    color={colors.primary}
                  />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Delete product"
                  onPress={() => setDeleteOpen(true)}
                  style={({ pressed }) => [
                    styles.circleBtn,
                    { opacity: pressed ? 0.8 : 1 },
                  ]}>
                  <Ionicons
                    name="trash-outline"
                    size={18}
                    color={colors.danger}
                  />
                </Pressable>
              </View>
            ) : null}
          </View>

          {/* Product Visual + Side Metrics */}
          <View style={styles.showcase}>
            {product.imageUrl ? (
              <Image
                source={{ uri: product.imageUrl }}
                contentFit="contain"
                style={styles.heroImage}
              />
            ) : (
              <View style={styles.heroPlaceholder}>
                <Ionicons name="cube-outline" size={84} color="#FFFFFF" />
              </View>
            )}

            <View style={styles.sideMetrics}>
              <Text style={styles.metricValue}>
                {product.currentStock} pcs
              </Text>
              <View style={styles.metricSubRow}>
                <Ionicons
                  name="notifications-outline"
                  size={13}
                  color="rgba(255,255,255,0.85)"
                />
                <Text style={styles.metricSub}>
                  Min {product.minThreshold}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Clean Key-Value Details Section */}
        <View
          style={[
            styles.details,
            { paddingHorizontal: spacing.xl, paddingTop: spacing.xl },
          ]}>
          <DetailRow label="Name" value={product.name} borderColor={colors.border} textColor={colors.text} labelColor={colors.textSecondary} />
          <DetailRow label="Code" value={product.barcode} tabular borderColor={colors.border} textColor={colors.text} labelColor={colors.textSecondary} />
          <DetailRow label="SKU" value={product.sku ?? '—'} borderColor={colors.border} textColor={colors.text} labelColor={colors.textSecondary} />
          <DetailRow
            label="Category"
            value={product.category?.name ?? 'Uncategorized'}
            borderColor={colors.border}
            textColor={colors.text}
            labelColor={colors.textSecondary}
          />
          <DetailRow
            label="Selling Price"
            value={formatCurrency(product.sellingPrice)}
            tabular
            borderColor={colors.border}
            textColor={colors.primary}
            labelColor={colors.textSecondary}
          />
          {manageCatalog ? (
            <DetailRow
              label="Purchase Cost"
              value={`${formatCurrency(product.purchaseCost)} (${marginPct}%)`}
              tabular
              borderColor={colors.border}
              textColor={colors.text}
              labelColor={colors.textSecondary}
            />
          ) : null}

          {/* Current Stock Status Row */}
          <View
            style={[
              styles.kvRow,
              {
                borderBottomColor: colors.border,
                borderBottomWidth: manageStock ? StyleSheet.hairlineWidth : 0,
              },
            ]}>
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              Open Quantity
            </Text>
            <View style={styles.stockStatusWrap}>
              <Badge label={stockLabel} variant={stockVariant} />
              <Text
                style={[
                  typography.bodyMedium,
                  styles.tabular,
                  { color: colors.text, fontWeight: '700' },
                ]}>
                {product.currentStock}
              </Text>
            </View>
          </View>

          {/* Interactive Quick Stock Stepper (Admin) */}
          {manageStock ? (
            <View style={[styles.stepperSection, { gap: spacing.lg }]}>
              <View style={styles.stepperRow}>
                <Text
                  style={[typography.body, { color: colors.textSecondary }]}>
                  Add Quantity
                </Text>

                <View style={[styles.stepperControls, { gap: spacing.sm }]}>
                  <Ionicons
                    name="layers-outline"
                    size={18}
                    color={colors.textMuted}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Decrease quantity"
                    disabled={quickAddQty === 0}
                    onPress={() =>
                      setQuickAddQty((prev) => Math.max(0, prev - 1))
                    }
                    style={({ pressed }) => [
                      styles.stepBtn,
                      {
                        borderColor: colors.border,
                        opacity:
                          quickAddQty === 0 ? 0.4 : pressed ? 0.75 : 1,
                      },
                    ]}>
                    <Ionicons name="remove" size={16} color={colors.text} />
                  </Pressable>

                  <Text
                    style={[
                      typography.heading,
                      styles.tabular,
                      styles.stepCount,
                      { color: colors.text },
                    ]}>
                    {quickAddQty}
                  </Text>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Increase quantity"
                    onPress={() => setQuickAddQty((prev) => prev + 1)}
                    style={({ pressed }) => [
                      styles.stepBtn,
                      {
                        backgroundColor: colors.primary,
                        borderColor: colors.primary,
                        opacity: pressed ? 0.85 : 1,
                      },
                    ]}>
                    <Ionicons name="add" size={16} color="#FFFFFF" />
                  </Pressable>
                </View>
              </View>

              <Pressable
                accessibilityRole="button"
                disabled={quickAddQty === 0}
                onPress={() => setQuickAddQty(0)}
                style={styles.undoWrap}>
                <Text
                  style={[
                    typography.label,
                    {
                      color:
                        quickAddQty > 0 ? colors.primary : colors.textMuted,
                    },
                  ]}>
                  undo reset
                </Text>
              </Pressable>

              <Button
                label={
                  quickAddQty > 0
                    ? `Save (+${quickAddQty} to Stock)`
                    : 'Save'
                }
                size="lg"
                fullWidth
                disabled={quickAddQty === 0}
                onPress={handleQuickSave}
                style={quickAddQty > 0 ? shadows.md : undefined}
              />

              <View style={[styles.moreActions, { gap: spacing.sm }]}>
                <Button
                  label="Stock In + Bill"
                  variant="outline"
                  size="sm"
                  icon="document-text-outline"
                  onPress={() =>
                    router.push(ROUTES.stockInForProduct(product.id))
                  }
                  style={styles.flex}
                />
                <Button
                  label="Adjust Stock"
                  variant="secondary"
                  size="sm"
                  icon="remove-circle-outline"
                  onPress={() =>
                    router.push(ROUTES.stockAdjustForProduct(product.id))
                  }
                  style={styles.flex}
                />
              </View>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={deleteOpen}
        title="Delete product?"
        message={`Remove "${product.name}" from inventory? Products referenced by stock movements or invoices cannot be deleted.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        destructive
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteOpen(false)}
      />
    </View>
  );
}

interface DetailRowProps {
  label: string;
  value: string;
  tabular?: boolean;
  borderColor: string;
  labelColor: string;
  textColor: string;
}

function DetailRow({
  label,
  value,
  tabular = false,
  borderColor,
  labelColor,
  textColor,
}: DetailRowProps) {
  return (
    <View style={[styles.kvRow, { borderBottomColor: borderColor }]}>
      <Text style={[styles.kvLabel, { color: labelColor }]}>{label}</Text>
      <Text
        numberOfLines={1}
        style={[
          styles.kvValue,
          tabular && styles.tabular,
          { color: textColor },
        ]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  root: {
    flex: 1,
  },
  hero: {
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  heroTitle: {
    color: '#FFFFFF',
  },
  heroActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  circleBtn: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  showcase: {
    height: 178,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  heroImage: {
    width: '68%',
    height: '100%',
  },
  heroPlaceholder: {
    width: 140,
    height: 140,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideMetrics: {
    position: 'absolute',
    right: 4,
    bottom: 16,
    alignItems: 'flex-end',
    gap: 3,
  },
  metricValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  metricSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricSub: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 12,
    fontWeight: '600',
  },
  details: {},
  kvRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  kvLabel: {
    fontSize: 14.5,
    fontWeight: '500',
  },
  kvValue: {
    fontSize: 14.5,
    fontWeight: '600',
    flexShrink: 1,
    textAlign: 'right',
  },
  stockStatusWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepperSection: {
    marginTop: 18,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepBtn: {
    width: 30,
    height: 30,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCount: {
    minWidth: 28,
    textAlign: 'center',
  },
  undoWrap: {
    alignSelf: 'center',
    paddingVertical: 4,
  },
  moreActions: {
    flexDirection: 'row',
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
