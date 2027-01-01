import { Ionicons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LowStockCard, TopSellingList } from '@/components/dashboard';
import { Card, SectionHeader, StatCard } from '@/components/ui';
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
  const insets = useSafeAreaInsets();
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
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#FFFFFF"
            colors={[colors.primary]}
          />
        }
        contentContainerStyle={{ paddingBottom: spacing.xl }}>
        {/* Curved Cobalt Blue Header */}
        <View
          style={[
            styles.header,
            {
              backgroundColor: colors.primary,
              paddingTop: insets.top + spacing.md,
              paddingHorizontal: spacing.lg,
              paddingBottom: spacing.xl,
              gap: spacing.md,
            },
          ]}>
          <View style={styles.headerRow}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={[typography.title, styles.headerTitle]}>
                Welcome, {user?.name ?? 'Admin'}
              </Text>
              <View style={[styles.datePill, { borderRadius: radius.full }]}>
                <Ionicons
                  name="calendar-outline"
                  size={13}
                  color="rgba(255,255,255,0.9)"
                />
                <Text style={styles.dateText}>
                  {formatDate(summary.date)} · {summary.timeZone}
                </Text>
              </View>
            </View>
            <View style={[styles.rolePill, { borderRadius: radius.full }]}>
              <Text style={styles.roleText}>ADMIN</Text>
            </View>
          </View>

          <View style={[styles.quickRow, { gap: spacing.sm }]}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push(ROUTES.POS)}
              style={({ pressed }) => [
                styles.quickPillPrimary,
                { borderRadius: radius.full, opacity: pressed ? 0.85 : 1 },
              ]}>
              <Ionicons name="cart-outline" size={16} color={colors.primary} />
              <Text style={[typography.label, { color: colors.primary }]}>
                New Sale
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => router.push(ROUTES.STOCK_IN)}
              style={({ pressed }) => [
                styles.quickPillGhost,
                { borderRadius: radius.full, opacity: pressed ? 0.8 : 1 },
              ]}>
              <Ionicons name="add-circle-outline" size={16} color="#FFFFFF" />
              <Text style={[typography.label, styles.whiteText]}>Stock In</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => router.push(ROUTES.PRODUCT_NEW)}
              style={({ pressed }) => [
                styles.quickPillGhost,
                { borderRadius: radius.full, opacity: pressed ? 0.8 : 1 },
              ]}>
              <Ionicons name="cube-outline" size={16} color="#FFFFFF" />
              <Text style={[typography.label, styles.whiteText]}>Add Item</Text>
            </Pressable>
          </View>
        </View>

        <View
          style={{
            padding: spacing.lg,
            gap: spacing.lg,
          }}>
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
                    No products are currently at or below their minimum
                    threshold.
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
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerTitle: {
    color: '#FFFFFF',
  },
  datePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  dateText: {
    color: 'rgba(255, 255, 255, 0.92)',
    fontSize: 12,
    fontWeight: '600',
  },
  rolePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  roleText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  quickRow: {
    flexDirection: 'row',
  },
  quickPillPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    minHeight: 38,
    paddingHorizontal: 10,
  },
  quickPillGhost: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    minHeight: 38,
    paddingHorizontal: 10,
  },
  whiteText: {
    color: '#FFFFFF',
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
