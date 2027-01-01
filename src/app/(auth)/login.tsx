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
    <View style={[styles.root, { backgroundColor: colors.surface }]}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.root}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { backgroundColor: colors.surface },
          ]}>
          {/* Top Dark Atmospheric Brand Hero */}
          <View
            style={[
              styles.hero,
              {
                paddingTop: insets.top + spacing.xxl + 8,
                paddingBottom: spacing.xxl + 36,
              },
            ]}>
            <View style={[styles.accentCircle, styles.accentTopRight]} />
            <View style={[styles.accentCircle, styles.accentBottomLeft]} />
            <View style={[styles.accentGridBox, styles.accentTile]} />

            <View
              style={[
                styles.brandMark,
                { borderRadius: radius.md },
              ]}>
              <Ionicons name="cube-outline" size={30} color="#FFFFFF" />
            </View>

            <Text style={styles.brandWordmark}>IMS MOBILE</Text>
            <Text style={styles.brandTagline}>
              Smart Inventory & Point of Sale
            </Text>
          </View>

          {/* Overlapping Rounded White Sheet */}
          <View
            style={[
              styles.sheet,
              {
                backgroundColor: colors.surface,
                paddingHorizontal: spacing.xl,
                paddingTop: spacing.md,
                paddingBottom: Math.max(insets.bottom, spacing.lg) + spacing.md,
                gap: spacing.md,
              },
            ]}>
            <View style={styles.handleWrap}>
              <View
                style={[styles.handle, { backgroundColor: colors.border }]}
              />
            </View>

            <View style={[styles.sheetHeader, { gap: spacing.xs }]}>
              <Text
                style={[
                  typography.title,
                  styles.sheetTitle,
                  { color: colors.primary },
                ]}>
                Login your account
              </Text>
              <Text
                style={[
                  typography.caption,
                  styles.sheetSubtitle,
                  { color: colors.textMuted },
                ]}>
                We need to authenticate you before proceeding{'\n'}Please enter
                your details to continue
              </Text>
            </View>

            {authError ? (
              <View
                style={[
                  styles.errorBanner,
                  {
                    backgroundColor: colors.dangerBg,
                    borderRadius: radius.md,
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

            <View style={{ gap: spacing.md }}>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    pill
                    leftIcon="mail-outline"
                    placeholder="Enter your email"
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
                    pill
                    inputRef={passwordRef}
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
            </View>

            <View style={[styles.ctaWrap, { marginTop: spacing.xs }]}>
              <Button
                label="Login"
                size="lg"
                fullWidth
                onPress={() => {
                  void handleSubmit(onSubmit)();
                }}
                style={shadows.md}
              />
            </View>

            {/* Quick Demo Divider */}
            <View
              style={[
                styles.dividerRow,
                { gap: spacing.sm, marginTop: spacing.sm },
              ]}>
              <View
                style={[styles.dividerLine, { backgroundColor: colors.border }]}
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
                style={[styles.dividerLine, { backgroundColor: colors.border }]}
              />
            </View>

            <View style={[styles.demoRow, { gap: spacing.sm }]}>
              <Pressable
                accessibilityRole="button"
                onPress={() => handleDemoLogin('ADMIN')}
                style={({ pressed }) => [
                  styles.demoPill,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: colors.border,
                    borderRadius: radius.full,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={16}
                  color={colors.primary}
                />
                <Text style={[typography.label, { color: colors.text }]}>
                  Admin Demo
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                onPress={() => handleDemoLogin('CASHIER')}
                style={({ pressed }) => [
                  styles.demoPill,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: colors.border,
                    borderRadius: radius.full,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}>
                <Ionicons
                  name="cart-outline"
                  size={16}
                  color={colors.primary}
                />
                <Text style={[typography.label, { color: colors.text }]}>
                  Cashier Demo
                </Text>
              </Pressable>
            </View>

            <Text
              style={[
                typography.caption,
                styles.footer,
                { color: colors.textMuted, marginTop: spacing.md },
              ]}>
              admin@example.com · cashier@example.com (UI Preview)
            </Text>
          </View>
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
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
    minHeight: 270,
  },
  accentCircle: {
    position: 'absolute',
    borderRadius: 999,
  },
  accentTopRight: {
    width: 220,
    height: 220,
    top: -80,
    right: -70,
    backgroundColor: 'rgba(11, 87, 208, 0.34)',
  },
  accentBottomLeft: {
    width: 190,
    height: 190,
    bottom: -75,
    left: -65,
    backgroundColor: 'rgba(59, 130, 246, 0.18)',
  },
  accentGridBox: {
    position: 'absolute',
    transform: [{ rotate: '18deg' }],
    borderRadius: 24,
  },
  accentTile: {
    width: 96,
    height: 96,
    bottom: 24,
    right: 26,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  brandMark: {
    width: 58,
    height: 58,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  brandWordmark: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: 3.5,
  },
  brandTagline: {
    color: 'rgba(255, 255, 255, 0.72)',
    fontSize: 13,
    marginTop: 6,
  },
  sheet: {
    flex: 1,
    marginTop: -28,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  handleWrap: {
    alignItems: 'center',
    marginBottom: 4,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 999,
  },
  sheetHeader: {
    alignItems: 'center',
    marginBottom: 8,
  },
  sheetTitle: {
    textAlign: 'center',
  },
  sheetSubtitle: {
    textAlign: 'center',
    lineHeight: 18,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  errorText: {
    flex: 1,
    fontWeight: '600',
  },
  ctaWrap: {
    paddingHorizontal: 16,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
  demoRow: {
    flexDirection: 'row',
  },
  demoPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    minHeight: 42,
    paddingHorizontal: 12,
  },
  footer: {
    textAlign: 'center',
  },
});
