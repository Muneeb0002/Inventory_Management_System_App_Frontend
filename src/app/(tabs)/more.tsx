import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  Badge,
  Card,
  ConfirmDialog,
  ListItem,
  Screen,
  SectionHeader,
} from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useAuthStore } from '@/store';
import { useAppTheme } from '@/theme';
import { canManageStaff, canManageStock, isAdmin, showToast } from '@/utils';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function MoreScreen() {
  const { colors, radius, spacing, typography } = useAppTheme();
  const user = useAuthStore((state) => state.user);
  const staff = useAuthStore((state) => state.staff);
  const switchRole = useAuthStore((state) => state.switchRole);
  const logout = useAuthStore((state) => state.logout);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const admin = isAdmin(user);
  const nextRole = admin ? 'CASHIER' : 'ADMIN';

  const handleSwitchRole = () => {
    switchRole(nextRole);
    showToast.info('Role Switched', `Now previewing as ${nextRole}`);
    router.replace(nextRole === 'ADMIN' ? ROUTES.DASHBOARD : ROUTES.POS);
  };

  const handleLogoutConfirm = () => {
    setLogoutOpen(false);
    logout();
    router.replace(ROUTES.LOGIN);
  };

  return (
    <Screen scroll edges={['left', 'right']}>
      <View style={[styles.stack, { gap: spacing.lg }]}>
        <Card elevated style={[styles.profileCard, { gap: spacing.md }]}>
          <View
            style={[
              styles.avatar,
              {
                backgroundColor: admin ? colors.warningBg : colors.infoBg,
                borderRadius: radius.full,
              },
            ]}>
            <Text
              style={[
                typography.heading,
                { color: admin ? colors.warning : colors.info },
              ]}>
              {getInitials(user?.name ?? 'Guest')}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <View style={styles.row}>
              <Text
                numberOfLines={1}
                style={[
                  typography.heading,
                  styles.profileName,
                  { color: colors.text },
                ]}>
                {user?.name ?? 'Guest'}
              </Text>
              <Badge
                label={user?.role ?? 'UNKNOWN'}
                variant={admin ? 'warning' : 'success'}
              />
            </View>
            <Text
              numberOfLines={1}
              style={[typography.body, { color: colors.textSecondary }]}>
              {user?.email ?? '-'}
            </Text>
          </View>
        </Card>

        <View style={{ gap: spacing.sm }}>
          <SectionHeader title="Operations" />
          <Card padded={false}>
            <ListItem
              title="Invoices"
              subtitle="Sales history & receipts"
              icon="receipt-outline"
              iconTone="primary"
              showChevron
              showDivider={canManageStock(user) || canManageStaff(user)}
              onPress={() => router.push(ROUTES.INVOICES)}
            />
            {canManageStock(user) ? (
              <ListItem
                title="Stock Movements"
                subtitle="IN, OUT & adjustment audit log"
                icon="swap-vertical-outline"
                iconTone="info"
                showChevron
                showDivider={canManageStaff(user)}
                onPress={() => router.push(ROUTES.STOCK_MOVEMENTS)}
              />
            ) : null}
            {canManageStaff(user) ? (
              <ListItem
                title="Staff Management"
                subtitle="Manage Admin & Cashier accounts"
                icon="people-outline"
                iconTone="warning"
                badgeLabel={String(staff.length)}
                badgeVariant="info"
                showChevron
                onPress={() => router.push(ROUTES.STAFF)}
              />
            ) : null}
          </Card>
        </View>

        <View style={{ gap: spacing.sm }}>
          <SectionHeader title="Session (Mock)" />
          <Card padded={false}>
            <ListItem
              title={`Switch to ${nextRole}`}
              subtitle="Preview role-based navigation"
              icon="sync-outline"
              iconTone="primary"
              showChevron
              showDivider
              onPress={handleSwitchRole}
            />
            <ListItem
              title="Logout"
              subtitle="Return to login screen"
              icon="log-out-outline"
              danger
              showChevron
              onPress={() => setLogoutOpen(true)}
            />
          </Card>
        </View>
      </View>

      <ConfirmDialog
        visible={logoutOpen}
        title="Log out?"
        message="You will be returned to the login screen. Mock session data will stay intact."
        confirmLabel="Logout"
        cancelLabel="Cancel"
        destructive
        onConfirm={handleLogoutConfirm}
        onCancel={() => setLogoutOpen(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    flex: 1,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    flex: 1,
    gap: 2,
  },
  profileName: {
    flexShrink: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
});
