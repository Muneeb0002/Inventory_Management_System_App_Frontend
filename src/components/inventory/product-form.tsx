import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Button, Card, ChipGroup, Input, Screen } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { type ProductFormValues, productFormSchema } from '@/schemas';
import { useInventoryStore, useScannerStore } from '@/store';
import { useAppTheme } from '@/theme';
import type { Product } from '@/types';
import {
  formatCurrency,
  parseDecimal,
  pickImageFromLibrary,
  showToast,
  takePhotoWithCamera,
} from '@/utils';

import { CategoriesSheet } from './category-modal';

interface ProductFormProps {
  mode: 'create' | 'edit';
  initialProduct?: Product;
}

export function ProductForm({ mode, initialProduct }: ProductFormProps) {
  const { colors, radius, spacing, typography } = useAppTheme();
  const categories = useInventoryStore((state) => state.categories);
  const addProduct = useInventoryStore((state) => state.addProduct);
  const updateProduct = useInventoryStore((state) => state.updateProduct);

  const lastScan = useScannerStore((state) => state.lastScan);
  const clearScanResult = useScannerStore((state) => state.clearScanResult);

  const [categoriesOpen, setCategoriesOpen] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    setError,
    watch,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: initialProduct?.name ?? '',
      barcode: initialProduct?.barcode ?? '',
      sku: initialProduct?.sku ?? '',
      purchaseCost: initialProduct?.purchaseCost ?? '',
      sellingPrice: initialProduct?.sellingPrice ?? '',
      minThreshold: String(initialProduct?.minThreshold ?? 5),
      categoryId: initialProduct?.categoryId ?? categories[0]?.id ?? 0,
      imageUri: initialProduct?.imageUrl ?? '',
    },
  });

  useEffect(() => {
    if (lastScan && lastScan.target === 'product-form') {
      setValue('barcode', lastScan.code, { shouldValidate: true });
      clearScanResult();
      showToast.info('Barcode Scanned', lastScan.code);
    }
  }, [lastScan, setValue, clearScanResult]);

  const watchedCost = watch('purchaseCost');
  const watchedPrice = watch('sellingPrice');
  const watchedImage = watch('imageUri');

  const costNum = parseDecimal(watchedCost);
  const priceNum = parseDecimal(watchedPrice);
  const hasMarginPreview = costNum > 0 && priceNum > 0;
  const unitProfit = priceNum - costNum;
  const marginPct =
    priceNum > 0 ? Math.round((unitProfit / priceNum) * 100) : 0;

  const handlePickImage = async (source: 'library' | 'camera') => {
    const result =
      source === 'library'
        ? await pickImageFromLibrary()
        : await takePhotoWithCamera();

    if (result.ok) {
      setValue('imageUri', result.uri, { shouldValidate: true });
    } else if (!result.canceled && result.error) {
      showToast.error('Image Error', result.error);
    }
  };

  const onSubmit = (values: ProductFormValues) => {
    const parsedThreshold = Number.parseInt(values.minThreshold, 10);

    if (mode === 'create') {
      const result = addProduct({
        name: values.name,
        barcode: values.barcode,
        sku: values.sku || undefined,
        purchaseCost: values.purchaseCost,
        sellingPrice: values.sellingPrice,
        minThreshold: Number.isFinite(parsedThreshold) ? parsedThreshold : 5,
        categoryId: values.categoryId,
        imageUri: values.imageUri || undefined,
      });

      if (!result.ok) {
        if (result.error.toLowerCase().includes('barcode')) {
          setError('barcode', { message: result.error });
        } else if (result.error.toLowerCase().includes('sku')) {
          setError('sku', { message: result.error });
        }
        showToast.error('Could Not Create Product', result.error);
        return;
      }

      showToast.success('Product Created', `${result.data.name} (Stock: 0)`);
      router.back();
      return;
    }

    if (!initialProduct) return;

    const result = updateProduct(initialProduct.id, {
      name: values.name,
      barcode: values.barcode,
      sku: values.sku || undefined,
      purchaseCost: values.purchaseCost,
      sellingPrice: values.sellingPrice,
      minThreshold: Number.isFinite(parsedThreshold) ? parsedThreshold : 5,
      categoryId: values.categoryId,
      imageUri: values.imageUri ? values.imageUri : null,
    });

    if (!result.ok) {
      if (result.error.toLowerCase().includes('barcode')) {
        setError('barcode', { message: result.error });
      } else if (result.error.toLowerCase().includes('sku')) {
        setError('sku', { message: result.error });
      }
      showToast.error('Could Not Update Product', result.error);
      return;
    }

    showToast.success('Product Updated', result.data.name);
    router.back();
  };

  return (
    <Screen scroll edges={['left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}>
        <View style={[styles.stack, { gap: spacing.lg }]}>
          <Card elevated style={{ gap: spacing.md }}>
            <Text style={[typography.heading, { color: colors.text }]}>
              Product Image
            </Text>
            <View style={[styles.imageRow, { gap: spacing.md }]}>
              {watchedImage ? (
                <Image
                  source={{ uri: watchedImage }}
                  contentFit="cover"
                  style={[
                    styles.preview,
                    {
                      borderRadius: radius.md,
                      backgroundColor: colors.surfaceMuted,
                    },
                  ]}
                />
              ) : (
                <View
                  style={[
                    styles.preview,
                    styles.previewPlaceholder,
                    {
                      backgroundColor: colors.surfaceMuted,
                      borderColor: colors.border,
                      borderRadius: radius.md,
                    },
                  ]}>
                  <Ionicons
                    name="image-outline"
                    size={28}
                    color={colors.textMuted}
                  />
                </View>
              )}

              <View style={[styles.imageActions, { gap: spacing.sm }]}>
                <View style={[styles.btnRow, { gap: spacing.sm }]}>
                  <Button
                    label="Gallery"
                    variant="secondary"
                    size="sm"
                    icon="images-outline"
                    onPress={() => handlePickImage('library')}
                    style={styles.flex}
                  />
                  <Button
                    label="Camera"
                    variant="outline"
                    size="sm"
                    icon="camera-outline"
                    onPress={() => handlePickImage('camera')}
                    style={styles.flex}
                  />
                </View>
                {watchedImage ? (
                  <Button
                    label="Remove Image"
                    variant="ghost"
                    size="sm"
                    icon="trash-outline"
                    onPress={() => setValue('imageUri', '')}
                  />
                ) : null}
                <Text style={[typography.caption, { color: colors.textMuted }]}>
                  JPEG, PNG, or WebP up to 5 MB
                </Text>
              </View>
            </View>
          </Card>

          <Card elevated style={{ gap: spacing.md }}>
            <Text style={[typography.heading, { color: colors.text }]}>
              Product Details
            </Text>

            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Product Name"
                  required
                  placeholder="e.g. Tea Pack"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={errors.name?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="barcode"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Barcode"
                  required
                  placeholder="e.g. 8901234567890"
                  autoCapitalize="none"
                  rightIcon="barcode-outline"
                  onRightIconPress={() =>
                    router.push(ROUTES.scannerForTarget('product-form'))
                  }
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={errors.barcode?.message}
                  helperText="Tap the barcode icon to scan"
                />
              )}
            />

            <Controller
              control={control}
              name="sku"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="SKU"
                  placeholder="Optional (e.g. TEA-001)"
                  autoCapitalize="characters"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={errors.sku?.message}
                />
              )}
            />

            <View style={{ gap: spacing.xs }}>
              <View style={styles.catHeader}>
                <Text style={[typography.label, { color: colors.text }]}>
                  Category <Text style={{ color: colors.danger }}>*</Text>
                </Text>
                <Pressable
                  accessibilityRole="button"
                  hitSlop={8}
                  onPress={() => setCategoriesOpen(true)}>
                  <Text style={[typography.label, { color: colors.primary }]}>
                    + Add Category
                  </Text>
                </Pressable>
              </View>

              <Controller
                control={control}
                name="categoryId"
                render={({ field: { onChange, value } }) => (
                  <ChipGroup<number>
                    selectedId={value}
                    onSelect={onChange}
                    items={categories.map((c) => ({ id: c.id, label: c.name }))}
                  />
                )}
              />
              {errors.categoryId?.message ? (
                <Text style={[typography.caption, { color: colors.danger }]}>
                  {errors.categoryId.message}
                </Text>
              ) : null}
            </View>
          </Card>

          <Card elevated style={{ gap: spacing.md }}>
            <Text style={[typography.heading, { color: colors.text }]}>
              Pricing & Stock Threshold
            </Text>

            <View style={[styles.btnRow, { gap: spacing.sm }]}>
              <View style={styles.flex}>
                <Controller
                  control={control}
                  name="purchaseCost"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Purchase Cost"
                      required
                      keyboardType="decimal-pad"
                      placeholder="120.00"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      error={errors.purchaseCost?.message}
                    />
                  )}
                />
              </View>
              <View style={styles.flex}>
                <Controller
                  control={control}
                  name="sellingPrice"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Selling Price"
                      required
                      keyboardType="decimal-pad"
                      placeholder="160.00"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      error={errors.sellingPrice?.message}
                    />
                  )}
                />
              </View>
            </View>

            {hasMarginPreview ? (
              <View
                style={[
                  styles.marginBanner,
                  {
                    backgroundColor:
                      unitProfit >= 0 ? colors.successBg : colors.dangerBg,
                    borderRadius: radius.sm,
                    padding: spacing.md,
                  },
                ]}>
                <Text
                  style={[
                    typography.caption,
                    {
                      color: unitProfit >= 0 ? colors.success : colors.danger,
                      fontWeight: '600',
                    },
                  ]}>
                  Est. Unit Profit: {formatCurrency(unitProfit)} ({marginPct}%
                  margin)
                </Text>
              </View>
            ) : null}

            <Controller
              control={control}
              name="minThreshold"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Min Stock Threshold"
                  required
                  keyboardType="number-pad"
                  placeholder="5"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={errors.minThreshold?.message}
                  helperText="Alerts trigger when stock is at or below this count"
                />
              )}
            />

            <View
              style={[
                styles.infoBox,
                {
                  backgroundColor: colors.infoBg,
                  borderRadius: radius.sm,
                  padding: spacing.md,
                  gap: spacing.sm,
                },
              ]}>
              <Ionicons
                name="information-circle-outline"
                size={18}
                color={colors.info}
              />
              <Text
                style={[
                  typography.caption,
                  styles.infoText,
                  { color: colors.info },
                ]}>
                {mode === 'create'
                  ? 'New products start with 0 stock. Add inventory later using Stock In.'
                  : `Current Stock: ${
                      initialProduct?.currentStock ?? 0
                    } (read-only). Use Stock In or Adjust Stock to change quantity.`}
              </Text>
            </View>
          </Card>

          <Button
            label={mode === 'create' ? 'Create Product' : 'Save Changes'}
            icon="checkmark-circle-outline"
            size="lg"
            fullWidth
            onPress={handleSubmit(onSubmit)}
          />
        </View>
      </KeyboardAvoidingView>

      <CategoriesSheet
        visible={categoriesOpen}
        onClose={() => setCategoriesOpen(false)}
        onCategoryCreated={(catId) =>
          setValue('categoryId', catId, { shouldValidate: true })
        }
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
  imageRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  preview: {
    width: 84,
    height: 84,
  },
  previewPlaceholder: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageActions: {
    flex: 1,
  },
  btnRow: {
    flexDirection: 'row',
  },
  catHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  marginBanner: {
    alignItems: 'center',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  infoText: {
    flex: 1,
  },
});
