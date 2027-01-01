import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Badge, Card } from '@/components/ui';
import { useAppTheme } from '@/theme';
import type { StockMovement } from '@/types';
import { formatDateTime } from '@/utils';

interface MovementCardProps {
  movement: StockMovement;
  onPressProduct?: (productId: number) => void;
  onPreviewBill?: (movement: StockMovement) => void;
}

export function MovementCard({
  movement,
  onPressProduct,
  onPreviewBill,
}: MovementCardProps) {
  const { colors, radius, spacing, typography } = useAppTheme();

  const meta = {
    IN: {
      icon: 'arrow-down-circle-outline' as const,
      bg: colors.successBg,
      fg: colors.success,
      variant: 'success' as const,
      prefix: '+',
    },
    OUT: {
      icon: 'arrow-up-circle-outline' as const,
      bg: colors.infoBg,
      fg: colors.info,
      variant: 'info' as const,
      prefix: '-',
    },
    ADJUSTMENT: {
      icon: 'remove-circle-outline' as const,
      bg: colors.warningBg,
      fg: colors.warning,
      variant: 'warning' as const,
      prefix: '-',
    },
  }[movement.type];

  return (
    <Card elevated style={{ gap: spacing.sm }}>
      <View style={[styles.topRow, { gap: spacing.md }]}>
        <View
          style={[
            styles.iconBox,
            { backgroundColor: meta.bg, borderRadius: radius.sm },
          ]}>
          <Ionicons name={meta.icon} size={22} color={meta.fg} />
        </View>

        <Pressable
          disabled={!onPressProduct}
          onPress={() => onPressProduct?.(movement.productId)}
          style={styles.titleWrap}>
          <Text
            numberOfLines={1}
            style={[typography.bodyMedium, { color: colors.text }]}>
            {movement.product?.name ?? `Product #${movement.productId}`}
          </Text>
          <Text
            numberOfLines={1}
            style={[typography.caption, { color: colors.textMuted }]}>
            {movement.product?.barcode ?? `#${movement.productId}`}
          </Text>
        </Pressable>

        <View style={styles.rightCol}>
          <Text
            style={[
              typography.heading,
              styles.tabular,
              { color: meta.fg },
            ]}>
            {meta.prefix}
            {movement.quantity}
          </Text>
          <Badge label={movement.type} variant={meta.variant} />
        </View>
      </View>

      {movement.note ? (
        <View
          style={[
            styles.noteBox,
            {
              backgroundColor: colors.surfaceMuted,
              borderRadius: radius.sm,
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.sm,
            },
          ]}>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            {movement.note}
          </Text>
        </View>
      ) : null}

      {movement.billImageUrl && onPreviewBill ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => onPreviewBill(movement)}
          style={({ pressed }) => [
            styles.billRow,
            {
              borderColor: colors.border,
              borderRadius: radius.sm,
              padding: spacing.xs + 2,
              gap: spacing.sm,
              opacity: pressed ? 0.8 : 1,
            },
          ]}>
          <Image
            source={{ uri: movement.billImageUrl }}
            contentFit="cover"
            style={[styles.billThumb, { borderRadius: radius.sm - 2 }]}
          />
          <Text style={[typography.label, { color: colors.primary, flex: 1 }]}>
            View Bill Photo
          </Text>
          <Ionicons
            name="expand-outline"
            size={18}
            color={colors.primary}
          />
        </Pressable>
      ) : null}

      <View style={[styles.footer, { gap: spacing.sm }]}>
        <View style={styles.userRow}>
          <Ionicons
            name="person-outline"
            size={14}
            color={colors.textMuted}
          />
          <Text
            numberOfLines={1}
            style={[typography.caption, { color: colors.textMuted }]}>
            {movement.user?.name ?? `User #${movement.userId}`}
          </Text>
        </View>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          {formatDateTime(movement.createdAt)}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: {
    flex: 1,
    gap: 2,
  },
  rightCol: {
    alignItems: 'flex-end',
    gap: 3,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  noteBox: {},
  billRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  billThumb: {
    width: 40,
    height: 40,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 1,
  },
});
