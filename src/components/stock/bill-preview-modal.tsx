import { Image } from 'expo-image';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui';
import { useAppTheme } from '@/theme';
import type { StockMovement } from '@/types';
import { formatDateTime } from '@/utils';

interface BillPreviewModalProps {
  movement: StockMovement | null;
  onClose: () => void;
}

export function BillPreviewModal({ movement, onClose }: BillPreviewModalProps) {
  const { colors, radius, shadows, spacing, typography } = useAppTheme();
  const visible = Boolean(movement?.billImageUrl);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}>
      <View style={styles.root}>
        <Pressable
          accessibilityLabel="Close bill preview"
          onPress={onClose}
          style={[styles.backdrop, { backgroundColor: colors.overlay }]}
        />

        <View
          style={[
            styles.card,
            shadows.md,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              padding: spacing.lg,
              gap: spacing.md,
            },
          ]}>
          <View style={{ gap: 2 }}>
            <Text style={[typography.heading, { color: colors.text }]}>
              Supplier Bill Photo
            </Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              {movement?.product?.name ?? `Product #${movement?.productId}`} ·{' '}
              {movement ? formatDateTime(movement.createdAt) : ''}
            </Text>
          </View>

          {movement?.billImageUrl ? (
            <Image
              source={{ uri: movement.billImageUrl }}
              contentFit="contain"
              style={[
                styles.image,
                {
                  borderRadius: radius.md,
                  backgroundColor: colors.surfaceMuted,
                },
              ]}
            />
          ) : null}

          {movement?.note ? (
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              Note: {movement.note}
            </Text>
          ) : null}

          <Button label="Close" variant="secondary" fullWidth onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderWidth: 1,
  },
  image: {
    width: '100%',
    height: 360,
  },
});
