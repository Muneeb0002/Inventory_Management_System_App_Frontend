import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  CurrencyText,
  EmptyState,
  Screen,
} from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useAuthStore, useInventoryStore } from '@/store';
import { useAppTheme } from '@/theme';
import {
  canManageCatalog,
  canManageStock,
  formatDateTime,
  parseDecimal,
  showToast,
} from '@/utils';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, radius, spacing, typography } = useAppTheme();

  const user = useAuthStore((state) => state.user);
  const products = useInventoryStore((state) => state.products);
  const deleteProduct = useInventoryStore((state) => state.deleteProduct);

  const [deleteOpen, setDeleteOpen] = useState(false);

  const numericId = Number(id);
  const product = products.find((p) => p.id === numericId);

  if (!product) {
    return (
      <Screen edges={['left', 'right', 'bottom']}>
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
  const stockLabel = isOut
    ? 'Out of Stock'
    : isLow
      ? 'Low Stock'
      : 'In Stock';
  const stockVariant = isOut ? 'danger' : isLow ? 'warning' : 'success';

  const fillPercent =
    product.minThreshold > 0
      ? Math.min(100, Math.round((product.currentStock / product.minThreshold) * 100))
      : product.currentStock > 0
        ? 100
        : 0;
  const barColor = isOut
    ? colors.danger
    : isLow
      ? colors.warning
      : colors.success;

  const costNum = parseDecimal(product.purchaseCost);
  const priceNum = parseDecimal(product.sellingPrice);
  const unitProfit = priceNum - costNum;
  const marginPct =
    priceNum > 0 ? Math.round((unitProfit / priceNum) * 100) : 0;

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
    <Screen scroll edges={['left', 'right', 'bottom']}>
      <View style={[styles.stack, { gap: spacing.lg }]}>
        <Card elevated style={[styles.heroCard, { gap: spacing.md }]}>
          {product.imageUrl ? (
            <Image
              source={{ uri: product.imageUrl }}
              contentFit="cover"
              style={[
                styles.heroImage,
                {
                  borderRadius: radius.md,
                  backgroundColor: colors.surfaceMuted,
                },
              ]}
            />
          ) : (
            <View
              style={[
                styles.heroImage,
                styles.heroPlaceholder,
                {
                  backgroundColor: colors.surfaceMuted,
                  borderRadius: radius.md,
                },
              ]}>
              <Ionicons
                name="cube-outline"
                size={38}
                color={colors.textMuted}
              />
            </View>
          )}

          <View style={styles.heroInfo}>
            <Text style={[typography.title, { color: colors.text }]}>
              {product.name}
            </Text>
            <View style={[styles.badgesRow, { gap: spacing.xs }]}>
              <Badge
                label={product.category?.name ?? 'Uncategorized'}
                variant="info"
              />
              <Badge label={stockLabel} variant={stockVariant} />
            </View>
          </View>
        </Card>

        <Card elevated style={{ gap: spacing.md }}>
          <Text style={[typography.heading, { color: colors.text }]}>
            Stock Overview
          </Text>
          <View style={styles.stockRow}>
            <View style={{ gap: 2 }}>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                Current Stock
              </Text>
              <Text
                style={[
                  typography.display,
                  styles.tabular,
                  { color: barColor },
                ]}>
                {product.currentStock}
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 2 }}>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                Min Threshold
              </Text>
              <Text
                style={[
                  typography.title,
                  styles.tabular,
                  { color: colors.textSecondary },
                ]}>
                {product.minThreshold}
              </Text>
            </View>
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
                  backgroundColor: barColor,
                  borderRadius: radius.full,
                },
              ]}
            />
          </View>
        </Card>

        <Card elevated style={{ gap: spacing.md }}>
          <Text style={[typography.heading, { color: colors.text }]}>
            Pricing
          </Text>
          <View style={styles.detailRow}>
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              Selling Price
            </Text>
            <CurrencyText
              amount={product.sellingPrice}
              size="lg"
              tone="primary"
            />
          </View>
          {manageCatalog ? (
            <>
              <View style={styles.detailRow}>
                <Text
                  style={[typography.body, { color: colors.textSecondary }]}>
                  Purchase Cost
                </Text>
                <CurrencyText amount={product.purchaseCost} size="md" />
              </View>
              <View style={styles.detailRow}>
                <Text
                  style={[typography.body, { color: colors.textSecondary }]}>
                  Unit Profit
                </Text>
                <Text
                  style={[
                    typography.label,
                    styles.tabular,
                    {
                      color: unitProfit >= 0 ? colors.success : colors.danger,
                    },
                  ]}>
                  {unitProfit >= 0 ? '+' : ''}Rs. {unitProfit.toFixed(2)} (
                  {marginPct}%)
                </Text>
              </View>
            </>
          ) : null}
        </Card>

        <Card style={{ gap: spacing.sm }}>
          <Text style={[typography.heading, { color: colors.text }]}>
            Identifiers & Audit
          </Text>
          <View style={styles.detailRow}>
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              Barcode
            </Text>
            <Text
              style={[
                typography.bodyMedium,
                styles.tabular,
                { color: colors.text },
              ]}>
              {product.barcode}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              SKU
            </Text>
            <Text style={[typography.bodyMedium, { color: colors.text }]}>
              {product.sku ?? '—'}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              Created
            </Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              {formatDateTime(product.createdAt)}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              Last Updated
            </Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              {formatDateTime(product.updatedAt)}
            </Text>
          </View>
        </Card>

        {manageCatalog || manageStock ? (
          <Card style={{ gap: spacing.sm }}>
            <Text style={[typography.heading, { color: colors.text }]}>
              Admin Actions
            </Text>
            {manageStock ? (
              <View style={[styles.btnRow, { gap: spacing.sm }]}>
                <Button
                  label="Stock In"
                  variant="primary"
                  icon="add-circle-outline"
                  onPress={() =>
                    router.push(ROUTES.stockInForProduct(product.id))
                  }
                  style={styles.flex}
                />
                <Button
                  label="Adjust Stock"
                  variant="secondary"
                  icon="remove-circle-outline"
                  onPress={() =>
                    router.push(ROUTES.stockAdjustForProduct(product.id))
                  }
                  style={styles.flex}
                />
              </View>
            ) : null}
            {manageCatalog ? (
              <View style={[styles.btnRow, { gap: spacing.sm }]}>
                <Button
                  label="Edit Product"
                  variant="outline"
                  icon="create-outline"
                  onPress={() => router.push(ROUTES.productEdit(product.id))}
                  style={styles.flex}
                />
                <Button
                  label="Delete"
                  variant="danger"
                  icon="trash-outline"
                  onPress={() => setDeleteOpen(true)}
                  style={styles.flex}
                />
              </View>
            ) : null}
          </Card>
        ) : null}
      </View>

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
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  stack: {
    flex: 1,
  },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroImage: {
    width: 84,
    height: 84,
  },
  heroPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroInfo: {
    flex: 1,
    gap: 8,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  track: {
    height: 8,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  btnRow: {
    flexDirection: 'row',
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
