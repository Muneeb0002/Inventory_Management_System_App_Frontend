import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AdminGuard } from '@/components/auth';
import {
  Badge,
  Button,
  Card,
  ChipGroup,
  EmptyState,
  Screen,
  SearchBar,
  SectionHeader,
} from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useAuthStore } from '@/store';
import { useAppTheme } from '@/theme';
import type { UserRole } from '@/types';
import { formatDate } from '@/utils';

type RoleFilter = 'ALL' | UserRole;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function StaffIndexScreen() {
  const { colors, radius, spacing, typography } = useAppTheme();
  const staff = useAuthStore((state) => state.staff);
  const currentUser = useAuthStore((state) => state.user);

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('ALL');

  const adminCount = staff.filter((m) => m.role === 'ADMIN').length;
  const cashierCount = staff.filter((m) => m.role === 'CASHIER').length;

  const query = search.trim().toLowerCase();
  const filteredStaff = staff.filter((member) => {
    const matchesRole = roleFilter === 'ALL' || member.role === roleFilter;
    const matchesSearch =
      !query ||
      member.name.toLowerCase().includes(query) ||
      member.email.toLowerCase().includes(query);
    return matchesRole && matchesSearch;
  });

  return (
    <AdminGuard>
      <Screen scroll edges={['left', 'right', 'bottom']}>
        <View style={[styles.stack, { gap: spacing.lg }]}>
          <View style={[styles.metricsRow, { gap: spacing.sm }]}>
            <Card elevated style={styles.metricCard}>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                Total
              </Text>
              <Text
                style={[
                  typography.title,
                  styles.tabular,
                  { color: colors.text },
                ]}>
                {staff.length}
              </Text>
            </Card>
            <Card elevated style={styles.metricCard}>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                Admins
              </Text>
              <Text
                style={[
                  typography.title,
                  styles.tabular,
                  { color: colors.warning },
                ]}>
                {adminCount}
              </Text>
            </Card>
            <Card elevated style={styles.metricCard}>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                Cashiers
              </Text>
              <Text
                style={[
                  typography.title,
                  styles.tabular,
                  { color: colors.info },
                ]}>
                {cashierCount}
              </Text>
            </Card>
          </View>

          <View style={{ gap: spacing.sm }}>
            <SearchBar
              value={search}
              onChangeText={setSearch}
              placeholder="Search staff by name or email..."
            />
            <ChipGroup<RoleFilter>
              selectedId={roleFilter}
              onSelect={setRoleFilter}
              items={[
                { id: 'ALL', label: 'All', count: staff.length },
                { id: 'ADMIN', label: 'Admin', count: adminCount },
                { id: 'CASHIER', label: 'Cashier', count: cashierCount },
              ]}
            />
          </View>

          <View style={{ gap: spacing.sm }}>
            <SectionHeader
              title="Team Members"
              subtitle={`${filteredStaff.length} ${
                filteredStaff.length === 1 ? 'account' : 'accounts'
              }`}
              actionLabel="+ Add Staff"
              onAction={() => router.push(ROUTES.STAFF_NEW)}
            />

            {filteredStaff.length === 0 ? (
              <Card>
                <EmptyState
                  icon="people-outline"
                  title="No staff found"
                  description="Try adjusting your search or filter, or add a new staff member."
                  actionLabel="Add Staff"
                  onAction={() => router.push(ROUTES.STAFF_NEW)}
                />
              </Card>
            ) : (
              <View style={{ gap: spacing.sm }}>
                {filteredStaff.map((member) => {
                  const memberIsAdmin = member.role === 'ADMIN';
                  const isSelf = member.id === currentUser?.id;
                  const active = member.isActive !== false;

                  return (
                    <Card
                      key={member.id}
                      elevated
                      style={{ gap: spacing.sm }}>
                      <View style={[styles.memberRow, { gap: spacing.md }]}>
                        <View
                          style={[
                            styles.avatar,
                            {
                              backgroundColor: memberIsAdmin
                                ? colors.warningBg
                                : colors.infoBg,
                              borderRadius: radius.full,
                            },
                          ]}>
                          <Text
                            style={[
                              typography.label,
                              {
                                color: memberIsAdmin
                                  ? colors.warning
                                  : colors.info,
                              },
                            ]}>
                            {getInitials(member.name)}
                          </Text>
                        </View>

                        <View style={styles.memberInfo}>
                          <View style={styles.nameRow}>
                            <Text
                              numberOfLines={1}
                              style={[
                                typography.bodyMedium,
                                styles.memberName,
                                { color: colors.text },
                              ]}>
                              {member.name}
                            </Text>
                            {isSelf ? (
                              <Badge label="You" variant="default" />
                            ) : null}
                          </View>
                          <Text
                            numberOfLines={1}
                            style={[
                              typography.caption,
                              { color: colors.textSecondary },
                            ]}>
                            {member.email}
                          </Text>
                          {member.createdAt ? (
                            <Text
                              style={[
                                typography.caption,
                                { color: colors.textMuted },
                              ]}>
                              Joined {formatDate(member.createdAt)}
                            </Text>
                          ) : null}
                        </View>
                      </View>

                      <View style={[styles.badgesRow, { gap: spacing.xs }]}>
                        <Badge
                          label={member.role}
                          variant={memberIsAdmin ? 'warning' : 'info'}
                        />
                        <Badge
                          label={active ? 'Active' : 'Inactive'}
                          variant={active ? 'success' : 'danger'}
                        />
                      </View>
                    </Card>
                  );
                })}
              </View>
            )}
          </View>

          <Button
            label="Add Staff Member"
            icon="person-add-outline"
            size="lg"
            fullWidth
            onPress={() => router.push(ROUTES.STAFF_NEW)}
          />
        </View>
      </Screen>
    </AdminGuard>
  );
}

const styles = StyleSheet.create({
  stack: {
    flex: 1,
  },
  metricsRow: {
    flexDirection: 'row',
  },
  metricCard: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: 12,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberInfo: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  memberName: {
    flexShrink: 1,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
