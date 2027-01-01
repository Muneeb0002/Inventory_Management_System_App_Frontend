import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CategoriesSheet, ProductCard } from '@/components/inventory';
import {
  Button,
  Card,
  Chip,
  ChipGroup,
  EmptyState,
  Screen,
  SearchBar,
  SectionHeader,
} from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useAuthStore, useInventoryStore, useScannerStore } from '@/store';
import { useAppTheme } from '@/theme';
import { canManageCatalog, canManageStock, showToast } from '@/utils';

export default function InventoryScreen() {
  const { spacing } = useAppTheme();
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
    <Screen scroll edges={['left', 'right']}>
      <View style={[styles.stack, { gap: spacing.lg }]}>
        <View style={{ gap: spacing.sm }}>
          <SearchBar
            value={search}
            onChangeText={setSearch}
            placeholder="Search name, barcode, or SKU..."
            onScanPress={() =>
              router.push(ROUTES.scannerForTarget('inventory'))
            }
          />

          <ChipGroup<number | 'ALL'>
            selectedId={selectedCategoryId}
            onSelect={setSelectedCategoryId}
            items={categoryItems}
          />

          <View style={[styles.actionRow, { gap: spacing.sm }]}>
            <Chip
              label="Low Stock Only"
              count={lowStockCount}
              icon="warning-outline"
              selected={lowStockOnly}
              onPress={() => setLowStockOnly((prev) => !prev)}
            />
            <Button
              label="Categories"
              variant="secondary"
              size="sm"
              icon="pricetags-outline"
              onPress={() => setCategoriesOpen(true)}
            />
            {manageCatalog ? (
              <Button
                label="Add Product"
                variant="primary"
                size="sm"
                icon="add"
                onPress={() => router.push(ROUTES.PRODUCT_NEW)}
                style={styles.addBtn}
              />
            ) : null}
          </View>
        </View>

        {manageStock ? (
          <View style={[styles.stockShortcuts, { gap: spacing.sm }]}>
            <Button
              label="Stock In"
              variant="outline"
              size="sm"
              icon="add-circle-outline"
              onPress={() => router.push(ROUTES.STOCK_IN)}
              style={styles.shortcutBtn}
            />
            <Button
              label="Adjust"
              variant="outline"
              size="sm"
              icon="remove-circle-outline"
              onPress={() => router.push(ROUTES.STOCK_ADJUST)}
              style={styles.shortcutBtn}
            />
            <Button
              label="Movements"
              variant="secondary"
              size="sm"
              icon="swap-vertical-outline"
              onPress={() => router.push(ROUTES.STOCK_MOVEMENTS)}
              style={styles.shortcutBtn}
            />
          </View>
        ) : null}

        <View style={{ gap: spacing.sm }}>
          <SectionHeader
            title="Products"
            subtitle={`${filteredProducts.length} ${
              filteredProducts.length === 1 ? 'item' : 'items'
            }`}
          />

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
        </View>
      </View>

      <CategoriesSheet
        visible={categoriesOpen}
        onClose={() => setCategoriesOpen(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    flex: 1,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  addBtn: {
    marginLeft: 'auto',
  },
  stockShortcuts: {
    flexDirection: 'row',
  },
  shortcutBtn: {
    flex: 1,
  },
});
