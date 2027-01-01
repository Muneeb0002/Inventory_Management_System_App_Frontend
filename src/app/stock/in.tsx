import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { AdminGuard } from '@/components/auth';
import { ProductPickerSheet } from '@/components/stock';
import { Badge, Button, Card, Chip, Input, Screen } from '@/components/ui';
import {
  type StockInFormInputValues,
  stockInFormSchema,
} from '@/schemas';
import { useAuthStore, useInventoryStore } from '@/store';
import { useAppTheme } from '@/theme';
import {
  pickImageFromLibrary,
  showToast,
  takePhotoWithCamera,
} from '@/utils';

const QUICK_QUANTITIES = [5, 10, 20, 50];

export default function StockInScreen() {
  const { productId: paramProductId } = useLocalSearchParams<{
    productId?: string;
  }>();
  const { colors, radius, spacing, typography } = useAppTheme();

  const user = useAuthStore((state) => state.user);
  const products = useInventoryStore((state) => state.products);
  const stockIn = useInventoryStore((state) => state.stockIn);

  const initialProductId = (() => {
    const parsed = Number(paramProductId);
    if (Number.isInteger(parsed) && products.some((p) => p.id === parsed)) {
      return parsed;
    }
    return 0;
  })();

  const [pickerOpen, setPickerOpen] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<StockInFormInputValues>({
    resolver: zodResolver(stockInFormSchema),
    defaultValues: {
      productId: initialProductId,
      quantity: '',
      note: '',
      billImageUri: '',
    },
  });

  const selectedProductId = watch('productId');
  const watchedQty = watch('quantity');
  const watchedBillUri = watch('billImageUri');

  const selectedProduct = products.find((p) => p.id === selectedProductId);
  const parsedQty = Number.parseInt(watchedQty, 10);
  const hasValidQty = Number.isInteger(parsedQty) && parsedQty > 0;

  const handleQuickQty = (amount: number) => {
    const next = hasValidQty ? parsedQty + amount : amount;
    setValue('quantity', String(next), { shouldValidate: true });
  };

  const handlePickBill = async (source: 'library' | 'camera') => {
    const result =
      source === 'library'
        ? await pickImageFromLibrary()
        : await takePhotoWithCamera();

    if (result.ok) {
      setValue('billImageUri', result.uri, { shouldValidate: true });
    } else if (!result.canceled && result.error) {
      showToast.error('Bill Photo Error', result.error);
    }
  };

  const onSubmit = (values: StockInFormInputValues) => {
    if (!user) return;
    const qty = Number.parseInt(values.quantity, 10);
    const result = stockIn(
      {
        productId: values.productId,
        quantity: qty,
        note: values.note || undefined,
        billImageUri: values.billImageUri || undefined,
      },
      user,
    );

    if (!result.ok) {
      showToast.error('Stock In Failed', result.error);
      return;
    }

    showToast.success(
      'Stock Added',
      `+${qty} ${result.data.product.name} (Now: ${result.data.product.currentStock})`,
    );
    router.back();
  };

  return (
    <AdminGuard>
      <Screen scroll edges={['left', 'right', 'bottom']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}>
          <View style={[styles.stack, { gap: spacing.lg }]}>
            <Card elevated style={{ gap: spacing.sm }}>
              <Text style={[typography.heading, { color: colors.text }]}>
                Product <Text style={{ color: colors.danger }}>*</Text>
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => setPickerOpen(true)}
                style={({ pressed }) => [
                  styles.pickerField,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: errors.productId
                      ? colors.danger
                      : colors.border,
                    borderRadius: radius.md,
                    padding: spacing.md,
                    gap: spacing.sm,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}>
                {selectedProduct ? (
                  <>
                    <View style={styles.pickerText}>
                      <Text
                        numberOfLines={1}
                        style={[typography.bodyMedium, { color: colors.text }]}>
                        {selectedProduct.name}
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={[
                          typography.caption,
                          { color: colors.textMuted },
                        ]}>
                        {selectedProduct.category?.name ?? 'Uncategorized'} ·{' '}
                        {selectedProduct.barcode}
                      </Text>
                    </View>
                    <Badge
                      label={`Stock: ${selectedProduct.currentStock}`}
                      variant={
                        selectedProduct.currentStock === 0
                          ? 'danger'
                          : selectedProduct.currentStock <=
                              selectedProduct.minThreshold
                            ? 'warning'
                            : 'success'
                      }
                    />
                  </>
                ) : (
                  <Text
                    style={[
                      typography.body,
                      styles.pickerText,
                      { color: colors.textMuted },
                    ]}>
                    Tap to select a product
                  </Text>
                )}
                <Ionicons
                  name="chevron-down"
                  size={18}
                  color={colors.textSecondary}
                />
              </Pressable>
              {errors.productId?.message ? (
                <Text style={[typography.caption, { color: colors.danger }]}>
                  {errors.productId.message}
                </Text>
              ) : null}
            </Card>

            <Card elevated style={{ gap: spacing.md }}>
              <Text style={[typography.heading, { color: colors.text }]}>
                Incoming Quantity
              </Text>

              <Controller
                control={control}
                name="quantity"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Quantity"
                    required
                    keyboardType="number-pad"
                    placeholder="e.g. 12"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.quantity?.message}
                  />
                )}
              />

              <View style={[styles.chipsRow, { gap: spacing.xs }]}>
                {QUICK_QUANTITIES.map((amount) => (
                  <Chip
                    key={amount}
                    label={`+${amount}`}
                    onPress={() => handleQuickQty(amount)}
                  />
                ))}
              </View>

              {selectedProduct && hasValidQty ? (
                <View
                  style={[
                    styles.previewBanner,
                    {
                      backgroundColor: colors.successBg,
                      borderRadius: radius.sm,
                      padding: spacing.md,
                      gap: spacing.sm,
                    },
                  ]}>
                  <Ionicons
                    name="trending-up-outline"
                    size={18}
                    color={colors.success}
                  />
                  <Text
                    style={[
                      typography.label,
                      styles.tabular,
                      { color: colors.success },
                    ]}>
                    Current: {selectedProduct.currentStock} → New Stock:{' '}
                    {selectedProduct.currentStock + parsedQty}
                  </Text>
                </View>
              ) : null}
            </Card>

            <Card elevated style={{ gap: spacing.md }}>
              <Text style={[typography.heading, { color: colors.text }]}>
                Note & Supplier Bill Photo
              </Text>

              <Controller
                control={control}
                name="note"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Note (Optional)"
                    placeholder="e.g. Supplier delivery"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.note?.message}
                  />
                )}
              />

              <View style={{ gap: spacing.sm }}>
                <Text style={[typography.label, { color: colors.text }]}>
                  Supplier Bill Photo (Optional)
                </Text>

                <View style={[styles.billRow, { gap: spacing.md }]}>
                  {watchedBillUri ? (
                    <Image
                      source={{ uri: watchedBillUri }}
                      contentFit="cover"
                      style={[
                        styles.billThumb,
                        {
                          borderRadius: radius.md,
                          backgroundColor: colors.surfaceMuted,
                        },
                      ]}
                    />
                  ) : (
                    <View
                      style={[
                        styles.billThumb,
                        styles.billPlaceholder,
                        {
                          backgroundColor: colors.surfaceMuted,
                          borderColor: colors.border,
                          borderRadius: radius.md,
                        },
                      ]}>
                      <Ionicons
                        name="document-text-outline"
                        size={28}
                        color={colors.textMuted}
                      />
                    </View>
                  )}

                  <View style={[styles.flex, { gap: spacing.sm }]}>
                    <View style={[styles.btnRow, { gap: spacing.sm }]}>
                      <Button
                        label="Gallery"
                        variant="secondary"
                        size="sm"
                        icon="images-outline"
                        onPress={() => handlePickBill('library')}
                        style={styles.flex}
                      />
                      <Button
                        label="Camera"
                        variant="outline"
                        size="sm"
                        icon="camera-outline"
                        onPress={() => handlePickBill('camera')}
                        style={styles.flex}
                      />
                    </View>
                    {watchedBillUri ? (
                      <Button
                        label="Remove Photo"
                        variant="ghost"
                        size="sm"
                        icon="trash-outline"
                        onPress={() => setValue('billImageUri', '')}
                      />
                    ) : null}
                    <Text
                      style={[typography.caption, { color: colors.textMuted }]}>
                      JPEG, PNG, or WebP up to 5 MB
                    </Text>
                  </View>
                </View>
              </View>
            </Card>

            <Button
              label="Record Stock In"
              icon="add-circle-outline"
              size="lg"
              fullWidth
              onPress={handleSubmit(onSubmit)}
            />
          </View>
        </KeyboardAvoidingView>

        <ProductPickerSheet
          visible={pickerOpen}
          onClose={() => setPickerOpen(false)}
          selectedProductId={selectedProductId || null}
          onSelect={(product) =>
            setValue('productId', product.id, { shouldValidate: true })
          }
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
  pickerField: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    minHeight: 54,
  },
  pickerText: {
    flex: 1,
    gap: 2,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  previewBanner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  billRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  billThumb: {
    width: 80,
    height: 80,
  },
  billPlaceholder: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnRow: {
    flexDirection: 'row',
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
