import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';

import {
  Badge,
  BottomSheet,
  Button,
  Card,
  EmptyState,
  Input,
  SectionHeader,
} from '@/components/ui';
import {
  type CreateCategoryFormValues,
  createCategorySchema,
} from '@/schemas';
import { useInventoryStore } from '@/store';
import { useAppTheme } from '@/theme';
import { showToast } from '@/utils';

interface CategoriesSheetProps {
  visible: boolean;
  onClose: () => void;
  onCategoryCreated?: (categoryId: number) => void;
}

export function CategoriesSheet({
  visible,
  onClose,
  onCategoryCreated,
}: CategoriesSheetProps) {
  const { colors, spacing, typography } = useAppTheme();
  const categories = useInventoryStore((state) => state.categories);
  const products = useInventoryStore((state) => state.products);
  const addCategory = useInventoryStore((state) => state.addCategory);

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateCategoryFormValues>({
    resolver: zodResolver(createCategorySchema),
    defaultValues: { name: '' },
  });

  const onSubmit = (values: CreateCategoryFormValues) => {
    const result = addCategory(values);
    if (!result.ok) {
      setError('name', { message: result.error });
      return;
    }

    reset({ name: '' });
    showToast.success('Category Added', result.data.name);
    onCategoryCreated?.(result.data.id);
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Categories"
      subtitle="Organize products by category"
      scrollable>
      <View style={{ gap: spacing.lg }}>
        <View style={{ gap: spacing.sm }}>
          <SectionHeader title="Add Category" />
          <View style={[styles.addRow, { gap: spacing.sm }]}>
            <View style={styles.inputWrap}>
              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="e.g. Beverages"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.name?.message}
                  />
                )}
              />
            </View>
            <Button
              label="Add"
              icon="add"
              onPress={handleSubmit(onSubmit)}
              style={styles.addBtn}
            />
          </View>
        </View>

        <View style={{ gap: spacing.sm }}>
          <SectionHeader
            title="Existing Categories"
            subtitle={`${categories.length} total`}
          />
          {categories.length === 0 ? (
            <EmptyState
              icon="pricetags-outline"
              title="No categories yet"
              description="Add your first category above."
            />
          ) : (
            <Card padded={false}>
              {categories.map((category, index) => {
                const count = products.filter(
                  (p) => p.categoryId === category.id,
                ).length;
                const hasDivider = index < categories.length - 1;

                return (
                  <View
                    key={category.id}
                    style={[
                      styles.catRow,
                      {
                        paddingVertical: spacing.md,
                        paddingHorizontal: spacing.lg,
                        borderBottomWidth: hasDivider
                          ? StyleSheet.hairlineWidth
                          : 0,
                        borderBottomColor: colors.border,
                      },
                    ]}>
                    <Text
                      style={[typography.bodyMedium, { color: colors.text }]}>
                      {category.name}
                    </Text>
                    <Badge
                      label={`${count} ${count === 1 ? 'product' : 'products'}`}
                      variant={count > 0 ? 'info' : 'default'}
                    />
                  </View>
                );
              })}
            </Card>
          )}
        </View>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  addRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  inputWrap: {
    flex: 1,
  },
  addBtn: {
    minHeight: 46,
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
});
