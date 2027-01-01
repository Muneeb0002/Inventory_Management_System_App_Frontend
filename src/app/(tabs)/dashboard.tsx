import { Ionicons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LowStockCard, TopSellingList } from '@/components/dashboard';
import { Badge, Button, Card, SectionHeader, StatCard } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useAuthStore, useInventoryStore, useSalesStore } from '@/store';
import { useAppTheme } from '@/theme';
import type { LowStockProduct } from '@/types';
import {
  formatCurrency,
  formatDate,
  isAdmin,
  parseDecimal,
  showToast,
} from '@/utils';

export default function DashboardScreen() {
  const { colors, radius, spacing, typography } = useAppTheme();
  const user = useAuthStore((state) => state.user);
  const invoices = useSalesStore((state) => state.invoices);
  const customers = useSalesStore((state) => state.customers);
  const products = useInventoryStore((state) => state.products);

  const [refreshing, setRefreshing] = useState(false);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (refreshTimerRef.current) {
        clearTimeout(refreshTimerRef.current);
      }
    };
  }, []);

  const summary = useMemo(() => {
    void invoices;
    void customers;
    return useSalesStore.getState().getDailySummary();
  }, [invoices, customers]);

  const lowStockProducts = useMemo<LowStockProduct[]>(() => {
    return products
      .filter((p) => p.currentStock <= p.minThreshold)
      .sort((a, b) => {
        if (a.currentStock === 0 && b.currentStock !== 0) return -1;
        if (b.currentStock === 0 && a.currentStock !== 0) return 1;
        return a.currentStock - b.currentStock;
      })
      .map((p) => ({
        id: p.id,
        name: p.name,
        barcode: p.barcode,
        sku: p.sku,
        currentStock: p.currentStock,
        minThreshold: p.minThreshold,
        sellingPrice: p.sellingPrice,
        categoryId: p.categoryId,
        category: {
          id: p.category?.id ?? p.categoryId,
          name: p.category?.name ?? 'Uncategorized',
        },
      }));
  }, [products]);

  const revenueNum = parseDecimal(summary.totalDailyRevenue);
  const profitNum = parseDecimal(summary.estimatedNetProfit);
  const profitMargin =
    revenueNum > 0 ? Math.round((profitNum / revenueNum) * 100) : 0;

  const creditCustomersCount = useMemo(
    () => customers.filter((c) => parseDecimal(c.creditBalance) > 0).length,
    [customers],
  );

  if (!isAdmin(user)) {
    return <Redirect href={ROUTES.POS} />;
  }

  const handleRefresh = () => {
    setRefreshing(true);
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
    }
    refreshTimerRef.current = setTimeout(() => {
      setRefreshing(false);
      showToast.info('Dashboard Updated', 'Showing latest local store figures');
    }, 350);
  };

  return (
    <SafeAreaView
      edges={['left', 'right']}
      style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }>
        <Card elevated style={{ gap: spacing.md }}>
          <View style={[styles.headerRow, { gap: spacing.sm }]}>
            <View style={styles.headerText}>
              <Text
                numberOfLines={1}
                style={[typography.title, { color: colors.text }]}>
                Welcome, {user?.name ?? 'Admin'}
              </Text>
              <View
                style={[
                  styles.datePill,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderRadius: radius.full,
                    paddingHorizontal: spacing.sm + 2,
                    paddingVertical: spacing.xs,
                    gap: spacing.xs,
                  },
                ]}>
                <Ionicons
                  name="calendar-outline"
                  size={13}
                  color={colors.textSecondary}
                />
                <Text
                  style={[
                    typography.caption,
                    { color: colors.textSecondary, fontWeight: '600' },
                  ]}>
                  {formatDate(summary.date)} · {summary.timeZone}
                </Text>
              </View>
            </View>
            <Badge label="ADMIN" variant="warning" />
          </View>

          <View style={[styles.quickActions, { gap: spacing.sm }]}>
            <Button
              label="New Sale"
              variant="primary"
              size="sm"
              icon="cart-outline"
              onPress={() => router.push(ROUTES.POS)}
              style={styles.quickActionBtn}
            />
            <Button
              label="Stock In"
              variant="secondary"
              size="sm"
              icon="add-circle-outline"
              onPress={() => router.push(ROUTES.STOCK_IN)}
              style={styles.quickActionBtn}
            />
            <Button
              label="Add Item"
              variant="outline"
              size="sm"
              icon="cube-outline"
              onPress={() => router.push(ROUTES.PRODUCT_NEW)}
              style={styles.quickActionBtn}
            />
          </View>
        </Card>

        <View style={{ gap: spacing.sm }}>
          <SectionHeader
            title="Today's Overview"
            subtitle="Mock metrics matching daily-summary schema"
          />
          <View style={[styles.kpiGrid, { gap: spacing.sm }]}>
            <View style={[styles.kpiRow, { gap: spacing.sm }]}>
              <StatCard
                label="Daily Revenue"
                value={formatCurrency(summary.totalDailyRevenue)}
                caption={`${summary.invoiceCount} invoices today`}
                icon="cash-outline"
                tone="primary"
                onPress={() => router.push(ROUTES.INVOICES)}
              />
              <StatCard
                label="Est. Net Profit"
                value={formatCurrency(summary.estimatedNetProfit)}
                caption={`${profitMargin}% est. margin`}
                icon="trending-up-outline"
                tone="success"
              />
            </View>
            <View style={[styles.kpiRow, { gap: spacing.sm }]}>
              <StatCard
                label="Today's Invoices"
                value={String(summary.invoiceCount)}
                caption="All payment modes"
                icon="receipt-outline"
                tone="info"
                onPress={() => router.push(ROUTES.INVOICES)}
              />
              <StatCard
                label="Pending Credit"
                value={formatCurrency(summary.totalPendingCustomerCredit)}
                caption={`${creditCustomersCount} ${
                  creditCustomersCount === 1 ? 'customer' : 'customers'
                }`}
                icon="wallet-outline"
                tone="warning"
                onPress={() => router.push(ROUTES.CUSTOMERS)}
              />
            </View>
          </View>
        </View>

        <View style={{ gap: spacing.sm }}>
          <SectionHeader
            title="Low Stock Alerts"
            subtitle={`${lowStockProducts.length} ${
              lowStockProducts.length === 1 ? 'item' : 'items'
            } at or below threshold`}
            actionLabel="Inventory"
            onAction={() => router.push(ROUTES.INVENTORY)}
          />
          {lowStockProducts.length === 0 ? (
            <Card style={[styles.healthyCard, { gap: spacing.sm }]}>
              <Ionicons
                name="checkmark-circle-outline"
                size={24}
                color={colors.success}
              />
              <View style={styles.healthyText}>
                <Text style={[typography.bodyMedium, { color: colors.text }]}>
                  All Stock Levels Healthy
                </Text>
                <Text
                  style={[typography.caption, { color: colors.textMuted }]}>
                  No products are currently at or below their minimum threshold.
                </Text>
              </View>
            </Card>
          ) : (
            <View style={{ gap: spacing.sm }}>
              {lowStockProducts.map((item) => (
                <LowStockCard
                  key={item.id}
                  item={item}
                  onPress={() => router.push(ROUTES.productDetail(item.id))}
                  onRestock={() =>
                    router.push(ROUTES.stockInForProduct(item.id))
                  }
                />
              ))}
            </View>
          )}
        </View>

        <View style={{ gap: spacing.sm }}>
          <SectionHeader
            title="Top Selling Today"
            subtitle="Ranked by quantity sold"
            actionLabel="Invoices"
            onAction={() => router.push(ROUTES.INVOICES)}
          />
          <TopSellingList
            items={summary.topSellingItems}
            onItemPress={(id) => router.push(ROUTES.productDetail(id))}
            onOpenPos={() => router.push(ROUTES.POS)}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  headerText: {
    flex: 1,
    gap: 6,
  },
  datePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  quickActionBtn: {
    flex: 1,
    minWidth: 96,
  },
  kpiGrid: {
    flexDirection: 'column',
  },
  kpiRow: {
    flexDirection: 'row',
  },
  healthyCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  healthyText: {
    flex: 1,
    gap: 2,
  },
});
