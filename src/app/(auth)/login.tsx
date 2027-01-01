import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Button, Card, Input, Screen } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { type LoginFormValues, loginSchema } from '@/schemas';
import { useAuthStore } from '@/store';
import { useAppTheme } from '@/theme';
import { isAdmin, showToast } from '@/utils';

export default function LoginScreen() {
  const { colors, radius, spacing, typography } = useAppTheme();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const loginWithEmail = useAuthStore((state) => state.loginWithEmail);
  const loginAsRole = useAuthStore((state) => state.loginAsRole);

  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  if (isAuthenticated && user) {
    return <Redirect href={isAdmin(user) ? ROUTES.DASHBOARD : ROUTES.POS} />;
  }

  const onSubmit = (values: LoginFormValues) => {
    const result = loginWithEmail(values.email);
    if (!result.ok) {
      setAuthError(result.error);
      showToast.error('Sign In Failed', result.error);
      return;
    }

    setAuthError(null);
    showToast.success('Welcome back', result.data.name);
    router.replace(isAdmin(result.data) ? ROUTES.DASHBOARD : ROUTES.POS);
  };

  const handleDemoLogin = (role: 'ADMIN' | 'CASHIER') => {
    setAuthError(null);
    loginAsRole(role);
    showToast.success(
      'Demo Sign In',
      role === 'ADMIN' ? 'Signed in as IMS Owner' : 'Signed in as Cashier One',
    );
    router.replace(role === 'ADMIN' ? ROUTES.DASHBOARD : ROUTES.POS);
  };

  return (
    <Screen scroll edges={['top', 'bottom', 'left', 'right']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}>
        <View style={[styles.container, { gap: spacing.xl }]}>
          <View style={[styles.brand, { gap: spacing.sm }]}>
            <View
              style={[
                styles.logoBox,
                {
                  backgroundColor: colors.primaryMuted,
                  borderRadius: radius.lg,
                },
              ]}>
              <Ionicons
                name="storefront-outline"
                size={36}
                color={colors.primary}
              />
            </View>
            <Text style={[typography.display, { color: colors.text }]}>
              IMS Mobile
            </Text>
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              Inventory & Point of Sale
            </Text>
          </View>

          <Card elevated style={{ gap: spacing.md }}>
            <View style={{ gap: 2 }}>
              <Text style={[typography.heading, { color: colors.text }]}>
                Sign in to your account
              </Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                Enter your staff credentials to continue
              </Text>
            </View>

            {authError ? (
              <View
                style={[
                  styles.errorBanner,
                  {
                    backgroundColor: colors.dangerBg,
                    borderRadius: radius.sm,
                    padding: spacing.md,
                    gap: spacing.sm,
                  },
                ]}>
                <Ionicons
                  name="alert-circle-outline"
                  size={18}
                  color={colors.danger}
                />
                <Text
                  style={[
                    typography.caption,
                    styles.errorText,
                    { color: colors.danger },
                  ]}>
                  {authError}
                </Text>
              </View>
            ) : null}

            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Email"
                  required
                  leftIcon="mail-outline"
                  placeholder="admin@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  autoCorrect={false}
                  value={value}
                  onBlur={onBlur}
                  onChangeText={(text) => {
                    if (authError) setAuthError(null);
                    onChange(text);
                  }}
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
                  placeholder="Enter your password"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoComplete="password"
                  rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  onRightIconPress={() => setShowPassword((prev) => !prev)}
                  value={value}
                  onBlur={onBlur}
                  onChangeText={(text) => {
                    if (authError) setAuthError(null);
                    onChange(text);
                  }}
                  error={errors.password?.message}
                />
              )}
            />

            <Button
              label="Sign In"
              icon="log-in-outline"
              size="lg"
              fullWidth
              onPress={handleSubmit(onSubmit)}
              style={{ marginTop: spacing.xs }}
            />
          </Card>

          <Card style={{ gap: spacing.md }}>
            <View style={{ gap: 2 }}>
              <Text style={[typography.label, { color: colors.text }]}>
                Quick Demo Login (UI Only)
              </Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                Mock users: admin@example.com or cashier@example.com (any
                password)
              </Text>
            </View>
            <View style={[styles.demoRow, { gap: spacing.sm }]}>
              <Button
                label="Login as Admin"
                variant="secondary"
                icon="shield-checkmark-outline"
                onPress={() => handleDemoLogin('ADMIN')}
                style={styles.flex}
              />
              <Button
                label="Login as Cashier"
                variant="outline"
                icon="cart-outline"
                onPress={() => handleDemoLogin('CASHIER')}
                style={styles.flex}
              />
            </View>
          </Card>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 16,
  },
  brand: {
    alignItems: 'center',
  },
  logoBox: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  errorText: {
    flex: 1,
    fontWeight: '600',
  },
  demoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
