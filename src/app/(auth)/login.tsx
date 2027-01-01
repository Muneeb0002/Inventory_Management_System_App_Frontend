import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Badge, Button, Card, Screen } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useAuthStore } from '@/store';
import { useAppTheme } from '@/theme';

export default function LoginPlaceholderScreen() {
  const { colors, spacing, typography } = useAppTheme();
  const loginAsRole = useAuthStore((state) => state.loginAsRole);

  const handleEnter = (role: 'ADMIN' | 'CASHIER') => {
    loginAsRole(role);
    router.replace(role === 'ADMIN' ? ROUTES.DASHBOARD : ROUTES.POS);
  };

  return (
    <Screen scroll edges={['top', 'bottom', 'left', 'right']}>
      <View style={[styles.container, { gap: spacing.lg }]}>
        <Card style={{ gap: spacing.md }}>
          <Badge label="Architecture Shell" variant="info" />
          <View style={{ gap: spacing.xs }}>
            <Text style={[typography.display, { color: colors.text }]}>
              IMS Mobile
            </Text>
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              Login screen shell. Choose a mock role below to inspect the
              role-based tabs and navigation stack. Full auth form arrives in
              Phase 2.
            </Text>
          </View>
          <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
            <Button
              label="Enter as Admin"
              fullWidth
              onPress={() => handleEnter('ADMIN')}
            />
            <Button
              label="Enter as Cashier"
              variant="outline"
              fullWidth
              onPress={() => handleEnter('CASHIER')}
            />
          </View>
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
});
