import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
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
  type StockAdjustFormInputValues,
  stockAdjustFormSchema,
} from '@/schemas';
import { useAuthStore, useInventoryStore } from '@/store';
import { useAppTheme } from '@/theme';
import { showToast } from '@/utils';

const QUICK_REASONS = [
  'Expired',
  'Damaged',
  'Lost / Missing',
  'Internal Use',
  'Count Correction',
];

export default function StockAdjustScreen() {
  const { productId: paramProductId } = useLocalSearchParams<{
    productId?: string;
  }>();
  const { colors, radius, spacing, typography } = useAppTheme();

  const user = useAuthStore((state) => state.user);
  const products = useInventoryStore((state) => state.products);
  const stockAdjust = useInventoryStore((state) => state.stockAdjust);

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
    setError,
    watch,
    formState: { errors },
  } = useForm<StockAdjustFormInputValues>({
    resolver: zodResolver(stockAdjustFormSchema),
    defaultValues: {
      productId: initialProductId,
      quantity: '',
      note: '',
    },
  });

  const selectedProductId = watch('productId');
  const watchedQty = watch('quantity');
  const watchedNote = watch('note');

  const selectedProduct = products.find((p) => p.id === selectedProductId);
  const parsedQty = Number.parseInt(watchedQty, 10);
  const hasValidQty = Number.isInteger(parsedQty) && parsedQty > 0;
  const remaining = selectedProduct
    ? selectedProduct.currentStock - (hasValidQty ? parsedQty : 0)
    : 0;

  const onSubmit = (values: StockAdjustFormInputValues) => {
    if (!user) return;
    const qty = Number.parseInt(values.quantity, 10);

    if (selectedProduct && qty > selectedProduct.currentStock) {
      setError('quantity', {
        message: `Cannot subtract ${qty} — only ${selectedProduct.currentStock} in stock`,
      });
      return;
    }

    const result = stockAdjust(
      {
        productId: values.productId,
        quantity: qty,
        note: values.note,
      },
      user,
    );

    if (!result.ok) {
      showToast.error('Adjustment Failed', result.error);
      return;
    }

    showToast.success(
      'Stock Adjusted',
      `-${qty} ${result.data.product.name} (Now: ${result.data.product.currentStock})`,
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

              {selectedProduct && selectedProduct.currentStock === 0 ? (
                <View
                  style={[
                    styles.banner,
                    {
                      backgroundColor: colors.warningBg,
                      borderRadius: radius.sm,
                      padding: spacing.md,
                      gap: spacing.sm,
                    },
                  ]}>
                  <Ionicons
                    name="warning-outline"
                    size={18}
                    color={colors.warning}
                  />
                  <Text
                    style={[
                      typography.caption,
                      styles.bannerText,
                      { color: colors.warning },
                    ]}>
                    This product currently has 0 stock and cannot be reduced
                    further.
                  </Text>
                </View>
              ) : null}
            </Card>

            <Card elevated style={{ gap: spacing.md }}>
              <Text style={[typography.heading, { color: colors.text }]}>
                Deduction Quantity
              </Text>

              <Controller
                control={control}
                name="quantity"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Quantity to Subtract"
                    required
                    keyboardType="number-pad"
                    placeholder="e.g. 2"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.quantity?.message}
                  />
                )}
              />

              {selectedProduct && hasValidQty ? (
                <View
                  style={[
                    styles.banner,
                    {
                      backgroundColor:
                        remaining < 0 ? colors.dangerBg : colors.warningBg,
                      borderRadius: radius.sm,
                      padding: spacing.md,
                      gap: spacing.sm,
                    },
                  ]}>
                  <Ionicons
                    name={
                      remaining < 0
                        ? 'alert-circle-outline'
                        : 'remove-circle-outline'
                    }
                    size={18}
                    color={remaining < 0 ? colors.danger : colors.warning}
                  />
                  <Text
                    style={[
                      typography.label,
                      styles.bannerText,
                      styles.tabular,
                      { color: remaining < 0 ? colors.danger : colors.warning },
                    ]}>
                    {remaining < 0
                      ? `Cannot subtract ${parsedQty} — only ${selectedProduct.currentStock} in stock`
                      : `Current: ${selectedProduct.currentStock} → After Adjustment: ${remaining}`}
                  </Text>
                </View>
              ) : null}
            </Card>

            <Card elevated style={{ gap: spacing.md }}>
              <View style={{ gap: 2 }}>
                <Text style={[typography.heading, { color: colors.text }]}>
                  Reason Note <Text style={{ color: colors.danger }}>*</Text>
                </Text>
                <Text style={[typography.caption, { color: colors.textMuted }]}>
                  A reason is required for every stock adjustment audit entry
                </Text>
              </View>

              <View style={[styles.chipsRow, { gap: spacing.xs }]}>
                {QUICK_REASONS.map((reason) => (
                  <Chip
                    key={reason}
                    label={reason}
                    selected={watchedNote === reason}
                    onPress={() =>
                      setValue('note', reason, { shouldValidate: true })
                    }
                  />
                ))}
              </View>

              <Controller
                control={control}
                name="note"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Reason Note"
                    required
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                    placeholder="Explain why stock is being reduced..."
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.note?.message}
                    style={styles.multiline}
                  />
                )}
              />
            </Card>

            <Button
              label="Apply Stock Adjustment"
              variant="danger"
              icon="remove-circle-outline"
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
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bannerText: {
    flex: 1,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  multiline: {
    minHeight: 84,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
