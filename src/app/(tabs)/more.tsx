import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Badge, Button, Card, Screen } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useAuthStore } from '@/store';
import { useAppTheme } from '@/theme';
import { canManageStaff, canManageStock, isAdmin } from '@/utils';

export default function MoreScreen() {
  const { colors, spacing, typography } = useAppTheme();
  const user = useAuthStore((state) => state.user);
  const switchRole = useAuthStore((state) => state.switchRole);
  const logout = useAuthStore((state) => state.logout);

  const admin = isAdmin(user);
  const nextRole = admin ? 'CASHIER' : 'ADMIN';

  const handleSwitchRole = () => {
    switchRole(nextRole);
    router.replace(nextRole === 'ADMIN' ? ROUTES.DASHBOARD : ROUTES.POS);
  };

  const handleLogout = () => {
    logout();
    router.replace(ROUTES.LOGIN);
  };

  return (
    <Screen scroll edges={['left', 'right']}>
      <View style={[styles.stack, { gap: spacing.lg }]}>
        <Card style={{ gap: spacing.sm }}>
          <View style={styles.row}>
            <Text style={[typography.heading, { color: colors.text }]}>
              {user?.name ?? 'Guest'}
            </Text>
            <Badge
              label={user?.role ?? 'UNKNOWN'}
              variant={admin ? 'warning' : 'success'}
            />
          </View>
          <Text style={[typography.body, { color: colors.textSecondary }]}>
            {user?.email ?? '-'}
          </Text>
        </Card>

        <Card style={{ gap: spacing.sm }}>
          <Text style={[typography.label, { color: colors.textSecondary }]}>
            Quick Links
          </Text>
          <Button
            label="Invoices"
            variant="outline"
            fullWidth
            onPress={() => router.push(ROUTES.INVOICES)}
          />
          {canManageStock(user) ? (
            <Button
              label="Stock Movements"
              variant="outline"
              fullWidth
              onPress={() => router.push(ROUTES.STOCK_MOVEMENTS)}
            />
          ) : null}
          {canManageStaff(user) ? (
            <Button
              label="Staff Management"
              variant="outline"
              fullWidth
              onPress={() => router.push(ROUTES.STAFF)}
            />
          ) : null}
        </Card>

        <Card style={{ gap: spacing.sm }}>
          <Text style={[typography.label, { color: colors.textSecondary }]}>
            Session Controls (Mock)
          </Text>
          <Button
            label={`Switch to ${nextRole}`}
            variant="secondary"
            fullWidth
            onPress={handleSwitchRole}
          />
          <Button
            label="Logout"
            variant="danger"
            fullWidth
            onPress={handleLogout}
          />
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
});
