import { type Href, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '@/theme';

import { Badge } from './badge';
import { Button } from './button';
import { Card } from './card';
import { Screen } from './screen';

export interface PlaceholderAction {
  label: string;
  href?: Href;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
}

interface ScreenPlaceholderProps {
  title: string;
  routePath: string;
  phase: string;
  access: 'ADMIN' | 'ADMIN & CASHIER' | 'PUBLIC';
  description: string;
  actions?: PlaceholderAction[];
  useTopSafeArea?: boolean;
}

export function ScreenPlaceholder({
  title,
  routePath,
  phase,
  access,
  description,
  actions = [],
  useTopSafeArea = false,
}: ScreenPlaceholderProps) {
  const { colors, spacing, typography } = useAppTheme();

  return (
    <Screen
      scroll
      edges={useTopSafeArea ? ['top', 'left', 'right'] : ['left', 'right']}>
      <View style={[styles.stack, { gap: spacing.lg }]}>
        <Card style={{ gap: spacing.md }}>
          <View style={styles.badges}>
            <Badge label={phase} variant="info" />
            <Badge
              label={access}
              variant={access === 'ADMIN' ? 'warning' : 'success'}
            />
          </View>
          <View style={{ gap: spacing.xs }}>
            <Text style={[typography.title, { color: colors.text }]}>
              {title}
            </Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Route: {routePath}
            </Text>
          </View>
          <Text style={[typography.body, { color: colors.textSecondary }]}>
            {description}
          </Text>
        </Card>

        {actions.length > 0 ? (
          <Card style={{ gap: spacing.sm }}>
            <Text style={[typography.label, { color: colors.textSecondary }]}>
              Quick Navigation Check
            </Text>
            {actions.map((action) => (
              <Button
                key={action.label}
                label={action.label}
                variant={action.variant ?? 'outline'}
                fullWidth
                onPress={() => {
                  if (action.onPress) {
                    action.onPress();
                  } else if (action.href) {
                    router.push(action.href);
                  }
                }}
              />
            ))}
          </Card>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    flex: 1,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});
