import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { type ComponentRef, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  type TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Input } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { type LoginFormValues, loginSchema } from '@/schemas';
import { useAuthStore } from '@/store';
import { useAppTheme } from '@/theme';
import { isAdmin, showToast } from '@/utils';

export default function LoginScreen() {
  const { colors, radius, shadows, spacing, typography } = useAppTheme();
  const insets = useSafeAreaInsets();
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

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
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.root}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, spacing.lg) + spacing.md },
          ]}>
          {/* Curved Hero Header */}
          <View
            style={[
              styles.hero,
              {
                backgroundColor: colors.primary,
                paddingTop: insets.top + spacing.xl,
                paddingBottom: spacing.xxl + 24,
                paddingHorizontal: spacing.xl,
              },
            ]}>
            <View style={[styles.decorCircle, styles.decorTopRight]} />
            <View style={[styles.decorCircle, styles.decorBottomLeft]} />

            <View
              style={[
                styles.logoBadge,
                shadows.md,
                { borderRadius: radius.lg + 2 },
              ]}>
              <Ionicons
                name="storefront-outline"
                size={34}
                color={colors.primary}
              />
            </View>

            <Text style={[typography.display, styles.heroTitle]}>
              IMS Mobile
            </Text>
            <Text style={[typography.body, styles.heroSubtitle]}>
              Smart Inventory & Point of Sale
            </Text>
          </View>

          {/* Overlapping Elevated Login Card */}
          <View
            style={[
              styles.cardWrap,
              { paddingHorizontal: spacing.lg },
            ]}>
            <View
              style={[
                styles.card,
                shadows.md,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  padding: spacing.xl,
                  gap: spacing.md,
                },
              ]}>
              <View style={{ gap: 2 }}>
                <Text style={[typography.title, { color: colors.text }]}>
                  Welcome Back
                </Text>
                <Text style={[typography.caption, { color: colors.textMuted }]}>
                  Sign in with your staff account to continue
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
                    returnKeyType="next"
                    submitBehavior="submit"
                    onSubmitEditing={() => passwordRef.current?.focus()}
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
                    inputRef={passwordRef}
                    label="Password"
                    required
                    leftIcon="lock-closed-outline"
                    placeholder="Enter your password"
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoComplete="password"
                    returnKeyType="done"
                    onSubmitEditing={() => {
                      void handleSubmit(onSubmit)();
                    }}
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

              {/* Quick Demo Divider */}
              <View style={[styles.dividerRow, { gap: spacing.sm }]}>
                <View
                  style={[
                    styles.dividerLine,
                    { backgroundColor: colors.border },
                  ]}
                />
                <Text
                  style={[
                    typography.caption,
                    styles.dividerText,
                    { color: colors.textMuted },
                  ]}>
                  OR QUICK DEMO
                </Text>
                <View
                  style={[
                    styles.dividerLine,
                    { backgroundColor: colors.border },
                  ]}
                />
              </View>

              {/* Compact Side-by-Side Role Tiles */}
              <View style={[styles.roleRow, { gap: spacing.sm }]}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => handleDemoLogin('ADMIN')}
                  style={({ pressed }) => [
                    styles.roleTile,
                    {
                      backgroundColor: colors.surfaceMuted,
                      borderColor: colors.border,
                      borderRadius: radius.md,
                      padding: spacing.md,
                      gap: spacing.sm,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}>
                  <View
                    style={[
                      styles.roleIcon,
                      {
                        backgroundColor: colors.warningBg,
                        borderRadius: radius.full,
                      },
                    ]}>
                    <Ionicons
                      name="shield-checkmark-outline"
                      size={18}
                      color={colors.warning}
                    />
                  </View>
                  <View style={styles.roleText}>
                    <Text
                      numberOfLines={1}
                      style={[typography.label, { color: colors.text }]}>
                      Admin
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={[
                        typography.caption,
                        styles.roleEmail,
                        { color: colors.textMuted },
                      ]}>
                      admin@example.com
                    </Text>
                  </View>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  onPress={() => handleDemoLogin('CASHIER')}
                  style={({ pressed }) => [
                    styles.roleTile,
                    {
                      backgroundColor: colors.surfaceMuted,
                      borderColor: colors.border,
                      borderRadius: radius.md,
                      padding: spacing.md,
                      gap: spacing.sm,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}>
                  <View
                    style={[
                      styles.roleIcon,
                      {
                        backgroundColor: colors.infoBg,
                        borderRadius: radius.full,
                      },
                    ]}>
                    <Ionicons
                      name="cart-outline"
                      size={18}
                      color={colors.info}
                    />
                  </View>
                  <View style={styles.roleText}>
                    <Text
                      numberOfLines={1}
                      style={[typography.label, { color: colors.text }]}>
                      Cashier
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={[
                        typography.caption,
                        styles.roleEmail,
                        { color: colors.textMuted },
                      ]}>
                      cashier@example.com
                    </Text>
                  </View>
                </Pressable>
              </View>
            </View>
          </View>

          <Text
            style={[
              typography.caption,
              styles.footer,
              { color: colors.textMuted, marginTop: spacing.xl },
            ]}>
            IMS Mobile v1.0 · UI Preview Mode
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  hero: {
    alignItems: 'center',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
    position: 'relative',
  },
  decorCircle: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 999,
  },
  decorTopRight: {
    width: 180,
    height: 180,
    top: -60,
    right: -50,
  },
  decorBottomLeft: {
    width: 140,
    height: 140,
    bottom: -45,
    left: -40,
  },
  logoBadge: {
    width: 68,
    height: 68,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  heroTitle: {
    color: '#FFFFFF',
    textAlign: 'center',
  },
  heroSubtitle: {
    color: 'rgba(255, 255, 255, 0.86)',
    textAlign: 'center',
    marginTop: 4,
  },
  cardWrap: {
    marginTop: -36,
  },
  card: {
    borderWidth: 1,
    borderRadius: 20,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  errorText: {
    flex: 1,
    fontWeight: '600',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  dividerLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
  },
  dividerText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  roleRow: {
    flexDirection: 'row',
  },
  roleTile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  roleIcon: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleText: {
    flex: 1,
    gap: 1,
  },
  roleEmail: {
    fontSize: 10.5,
  },
  footer: {
    textAlign: 'center',
  },
});
