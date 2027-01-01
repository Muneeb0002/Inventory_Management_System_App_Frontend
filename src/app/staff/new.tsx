import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { type ComponentProps, useState } from 'react';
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
import { Button, Card, Input, Screen } from '@/components/ui';
import { type CreateUserFormValues, createUserSchema } from '@/schemas';
import { useAuthStore } from '@/store';
import { useAppTheme } from '@/theme';
import type { UserRole } from '@/types';
import { showToast } from '@/utils';

type IconName = ComponentProps<typeof Ionicons>['name'];

const ROLE_OPTIONS: {
  role: UserRole;
  title: string;
  description: string;
  icon: IconName;
}[] = [
  {
    role: 'CASHIER',
    title: 'Cashier',
    description: 'POS checkout, barcode lookup, customer list & invoices',
    icon: 'cart-outline',
  },
  {
    role: 'ADMIN',
    title: 'Admin',
    description:
      'Full access: dashboard, products, stock audit, credit & staff',
    icon: 'shield-checkmark-outline',
  },
];

export default function NewStaffScreen() {
  const { colors, radius, spacing, typography } = useAppTheme();
  const addStaff = useAuthStore((state) => state.addStaff);
  const [showPassword, setShowPassword] = useState(false);

  const {
    control,
    handleSubmit,
    setError,
    watch,
    formState: { errors },
  } = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      role: 'CASHIER',
    },
  });

  const passwordLength = (watch('password') ?? '').length;

  const onSubmit = (values: CreateUserFormValues) => {
    const result = addStaff(values);
    if (!result.ok) {
      if (result.error.toLowerCase().includes('email')) {
        setError('email', { message: result.error });
      }
      showToast.error('Could Not Create Staff', result.error);
      return;
    }

    showToast.success('Staff Added', `${result.data.name} (${result.data.role})`);
    router.back();
  };

  return (
    <AdminGuard>
      <Screen scroll edges={['left', 'right', 'bottom']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}>
          <View style={[styles.stack, { gap: spacing.lg }]}>
            <Card elevated style={{ gap: spacing.md }}>
              <View style={{ gap: 2 }}>
                <Text style={[typography.heading, { color: colors.text }]}>
                  Account Details
                </Text>
                <Text style={[typography.caption, { color: colors.textMuted }]}>
                  Password hashes are never stored or returned in responses
                </Text>
              </View>

              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Full Name"
                    required
                    leftIcon="person-outline"
                    placeholder="e.g. Cashier One"
                    autoCapitalize="words"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.name?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Email Address"
                    required
                    leftIcon="mail-outline"
                    placeholder="cashier@example.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    autoCorrect={false}
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.email?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Password"
                    required
                    leftIcon="lock-closed-outline"
                    placeholder="At least 8 characters"
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    onRightIconPress={() => setShowPassword((prev) => !prev)}
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.password?.message}
                    helperText={
                      passwordLength >= 8
                        ? 'Minimum 8 characters met'
                        : `${passwordLength}/8 characters minimum`
                    }
                  />
                )}
              />
            </Card>

            <Card style={{ gap: spacing.md }}>
              <View style={{ gap: 2 }}>
                <Text style={[typography.heading, { color: colors.text }]}>
                  Account Role
                </Text>
                <Text style={[typography.caption, { color: colors.textMuted }]}>
                  Defaults to Cashier. Admins have full access.
                </Text>
              </View>

              <Controller
                control={control}
                name="role"
                render={({ field: { onChange, value } }) => (
                  <View style={{ gap: spacing.sm }}>
                    {ROLE_OPTIONS.map((option) => {
                      const selected = value === option.role;
                      return (
                        <Pressable
                          key={option.role}
                          accessibilityRole="radio"
                          accessibilityState={{ selected }}
                          onPress={() => onChange(option.role)}
                          style={({ pressed }) => [
                            styles.roleCard,
                            {
                              backgroundColor: selected
                                ? colors.primaryMuted
                                : colors.surface,
                              borderColor: selected
                                ? colors.primary
                                : colors.border,
                              borderRadius: radius.md,
                              padding: spacing.md,
                              gap: spacing.md,
                              opacity: pressed ? 0.85 : 1,
                            },
                          ]}>
                          <View
                            style={[
                              styles.roleIcon,
                              {
                                backgroundColor: selected
                                  ? colors.primary
                                  : colors.surfaceMuted,
                                borderRadius: radius.sm,
                              },
                            ]}>
                            <Ionicons
                              name={option.icon}
                              size={20}
                              color={
                                selected
                                  ? colors.primaryText
                                  : colors.textSecondary
                              }
                            />
                          </View>

                          <View style={styles.roleText}>
                            <Text
                              style={[
                                typography.bodyMedium,
                                { color: colors.text },
                              ]}>
                              {option.title}
                            </Text>
                            <Text
                              style={[
                                typography.caption,
                                { color: colors.textSecondary },
                              ]}>
                              {option.description}
                            </Text>
                          </View>

                          <Ionicons
                            name={
                              selected
                                ? 'checkmark-circle'
                                : 'ellipse-outline'
                            }
                            size={22}
                            color={
                              selected ? colors.primary : colors.textMuted
                            }
                          />
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              />
            </Card>

            <Button
              label="Create Staff Account"
              icon="checkmark-circle-outline"
              size="lg"
              fullWidth
              onPress={handleSubmit(onSubmit)}
            />
          </View>
        </KeyboardAvoidingView>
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
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
  },
  roleIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleText: {
    flex: 1,
    gap: 2,
  },
});
