import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CategoriesSheet,
  ProductCard,
  ProductGridCard,
} from '@/components/inventory';
import {
  Button,
  Card,
  Chip,
  ChipGroup,
  EmptyState,
  SearchBar,
} from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useAuthStore, useInventoryStore, useScannerStore } from '@/store';
import { useAppTheme } from '@/theme';
import { canManageCatalog, canManageStock, showToast } from '@/utils';

export default function InventoryScreen() {
  const { colors, radius, shadows, spacing, typography } = useAppTheme();
  const insets = useSafeAreaInsets();

  const user = useAuthStore((state) => state.user);
  const products = useInventoryStore((state) => state.products);
  const categories = useInventoryStore((state) => state.categories);
  const getProductByBarcode = useInventoryStore(
    (state) => state.getProductByBarcode,
  );

  const lastScan = useScannerStore((state) => state.lastScan);
  const clearScanResult = useScannerStore((state) => state.clearScanResult);

  const [search, setSearch] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | 'ALL'>(
    'ALL',
  );
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  const manageCatalog = canManageCatalog(user);
  const manageStock = canManageStock(user);

  useEffect(() => {
    if (!lastScan || lastScan.target !== 'inventory') return;

    const code = lastScan.code;
    clearScanResult();

    const matched = getProductByBarcode(code);
    if (matched) {
      showToast.success('Product Found', matched.name);
      router.push(ROUTES.productDetail(matched.id));
    } else {
      setSearch(code);
      showToast.warning(
        'Product Not Found',
        `No item matches barcode ${code}`,
      );
    }
  }, [lastScan, clearScanResult, getProductByBarcode]);

  const lowStockCount = useMemo(
    () => products.filter((p) => p.currentStock <= p.minThreshold).length,
    [products],
  );

  const categoryItems = useMemo(() => {
    return [
      { id: 'ALL' as const, label: 'All', count: products.length },
      ...categories.map((cat) => ({
        id: cat.id,
        label: cat.name,
        count: products.filter((p) => p.categoryId === cat.id).length,
      })),
    ];
  }, [categories, products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        selectedCategoryId === 'ALL' ||
        product.categoryId === selectedCategoryId;
      const matchesLowStock =
        !lowStockOnly || product.currentStock <= product.minThreshold;
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.barcode.toLowerCase().includes(q) ||
        (product.sku ?? '').toLowerCase().includes(q);
      return matchesCategory && matchesLowStock && matchesSearch;
    });
  }, [products, search, selectedCategoryId, lowStockOnly]);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />

      {/* Curved Cobalt Blue Top Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.primary,
            paddingTop: insets.top + spacing.md,
            paddingHorizontal: spacing.lg,
            paddingBottom: spacing.lg,
            gap: spacing.md,
          },
        ]}>
        <View style={styles.headerRow}>
          <Text style={[typography.title, styles.headerTitle]}>
            Inventory List
          </Text>

          <View style={[styles.headerActions, { gap: spacing.sm }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Manage categories"
              onPress={() => setCategoriesOpen(true)}
              style={({ pressed }) => [
                styles.circleHeaderBtn,
                { opacity: pressed ? 0.8 : 1 },
              ]}>
              <Ionicons
                name="pricetags-outline"
                size={18}
                color={colors.primary}
              />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Toggle view mode"
              onPress={() =>
                setViewMode((prev) => (prev === 'grid' ? 'list' : 'grid'))
              }
              style={({ pressed }) => [
                styles.viewTogglePill,
                { opacity: pressed ? 0.8 : 1 },
              ]}>
              <Ionicons
                name={viewMode === 'grid' ? 'grid-outline' : 'list-outline'}
                size={15}
                color="#FFFFFF"
              />
              <Text style={styles.viewToggleText}>
                {viewMode === 'grid' ? 'Grid' : 'List'}
              </Text>
            </Pressable>
          </View>
        </View>

        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search the products"
          onScanPress={() =>
            router.push(ROUTES.scannerForTarget('inventory'))
          }
          style={styles.searchOverride}
        />
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingTop: spacing.md,
          paddingHorizontal: spacing.lg,
          paddingBottom: manageCatalog ? 96 : spacing.xl,
          gap: spacing.md,
        }}>
        <ChipGroup<number | 'ALL'>
          selectedId={selectedCategoryId}
          onSelect={setSelectedCategoryId}
          items={categoryItems}
        />

        <View style={[styles.filterRow, { gap: spacing.sm }]}>
          <Chip
            label="Low Stock"
            count={lowStockCount}
            icon="warning-outline"
            selected={lowStockOnly}
            onPress={() => setLowStockOnly((prev) => !prev)}
          />
          {manageStock ? (
            <>
              <Button
                label="Stock In"
                variant="secondary"
                size="sm"
                icon="add-circle-outline"
                onPress={() => router.push(ROUTES.STOCK_IN)}
              />
              <Button
                label="Audit"
                variant="outline"
                size="sm"
                icon="swap-vertical-outline"
                onPress={() => router.push(ROUTES.STOCK_MOVEMENTS)}
              />
            </>
          ) : null}
        </View>

        {filteredProducts.length === 0 ? (
          <Card>
            <EmptyState
              icon="cube-outline"
              title="No products found"
              description="Try adjusting your search or category filter."
              actionLabel={manageCatalog ? 'Add Product' : undefined}
              onAction={
                manageCatalog
                  ? () => router.push(ROUTES.PRODUCT_NEW)
                  : undefined
              }
            />
          </Card>
        ) : viewMode === 'grid' ? (
          <View style={styles.grid}>
            {filteredProducts.map((product, index) => (
              <View key={product.id} style={styles.gridCell}>
                <ProductGridCard
                  product={product}
                  index={index}
                  onPress={() => router.push(ROUTES.productDetail(product.id))}
                />
              </View>
            ))}
          </View>
        ) : (
          <View style={{ gap: spacing.sm }}>
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                showCost={manageCatalog}
                onPress={() => router.push(ROUTES.productDetail(product.id))}
              />
            ))}
          </View>
        )}
      </ScrollView>

      {/* Circular Floating Action Button (Admin) */}
      {manageCatalog ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add product"
          onPress={() => router.push(ROUTES.PRODUCT_NEW)}
          style={({ pressed }) => [
            styles.fab,
            shadows.md,
            {
              backgroundColor: colors.primary,
              borderRadius: radius.full,
              transform: [{ scale: pressed ? 0.94 : 1 }],
            },
          ]}>
          <Ionicons name="add" size={28} color="#FFFFFF" />
        </Pressable>
      ) : null}

      <CategoriesSheet
        visible={categoriesOpen}
        onClose={() => setCategoriesOpen(false)}
      />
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
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerTitle: {
    color: '#FFFFFF',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  circleHeaderBtn: {
    width: 34,
    height: 34,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewTogglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    height: 34,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.55)',
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  viewToggleText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '600',
  },
  searchOverride: {
    borderWidth: 0,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  gridCell: {
    width: '50%',
    paddingHorizontal: 6,
    marginBottom: 12,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
