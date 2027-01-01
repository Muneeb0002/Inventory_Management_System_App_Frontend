import { Ionicons } from '@expo/vector-icons';
import {
  type BarcodeScanningResult,
  CameraView,
  useCameraPermissions,
} from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Card, Chip, Input, Screen } from '@/components/ui';
import { type ScannerTarget, useScannerStore } from '@/store';
import { useAppTheme } from '@/theme';

export default function ScannerScreen() {
  const { colors, radius, spacing, typography } = useAppTheme();
  const { target: rawTarget } = useLocalSearchParams<{
    target?: string;
  }>();
  const target: ScannerTarget =
    rawTarget === 'product-form' || rawTarget === 'pos'
      ? rawTarget
      : 'inventory';

  const setScanResult = useScannerStore((state) => state.setScanResult);
  const [permission, requestPermission] = useCameraPermissions();

  const [torch, setTorch] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [manualError, setManualError] = useState<string | null>(null);

  const finishWithCode = (code: string) => {
    const trimmed = code.trim();
    if (!trimmed) {
      setManualError('Enter a valid barcode');
      return;
    }
    setManualError(null);
    setScanResult(target, trimmed);
    router.back();
  };

  const handleBarCodeScanned = (result: BarcodeScanningResult) => {
    if (scanned) return;
    setScanned(true);
    finishWithCode(result.data);
  };

  const isWeb = Platform.OS === 'web';
  const cameraGranted = !isWeb && permission?.granted;

  return (
    <Screen scroll edges={['left', 'right', 'bottom']}>
      <View style={[styles.stack, { gap: spacing.lg }]}>
        {cameraGranted ? (
          <View
            style={[
              styles.cameraBox,
              { borderRadius: radius.lg, borderColor: colors.border },
            ]}>
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              enableTorch={torch}
              barcodeScannerSettings={{
                barcodeTypes: [
                  'ean13',
                  'ean8',
                  'upc_a',
                  'upc_e',
                  'code128',
                  'code39',
                  'qr',
                ],
              }}
              onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
            />

            <View style={styles.overlay}>
              <View style={[styles.scanFrame, { borderRadius: radius.md }]} />
              <Text style={styles.overlayHint}>
                Align barcode inside the frame
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Toggle flashlight"
              onPress={() => setTorch((prev) => !prev)}
              style={[
                styles.torchBtn,
                {
                  backgroundColor: torch
                    ? colors.warning
                    : 'rgba(15, 23, 42, 0.72)',
                  borderRadius: radius.full,
                },
              ]}>
              <Ionicons
                name={torch ? 'flash' : 'flash-off'}
                size={20}
                color="#FFFFFF"
              />
            </Pressable>
          </View>
        ) : (
          <Card elevated style={[styles.permCard, { gap: spacing.md }]}>
            <View
              style={[
                styles.permIcon,
                {
                  backgroundColor: colors.primaryMuted,
                  borderRadius: radius.full,
                },
              ]}>
              <Ionicons
                name="camera-outline"
                size={32}
                color={colors.primary}
              />
            </View>
            <Text
              style={[
                typography.heading,
                { color: colors.text, textAlign: 'center' },
              ]}>
              {isWeb
                ? 'Camera Scanner Unavailable on Web'
                : 'Camera Access Required'}
            </Text>
            <Text
              style={[
                typography.body,
                { color: colors.textSecondary, textAlign: 'center' },
              ]}>
              {isWeb
                ? 'Use the manual barcode entry below to test scanning on web.'
                : 'Allow camera permission to scan product barcodes, or enter a code manually below.'}
            </Text>
            {!isWeb ? (
              <Button
                label="Allow Camera Access"
                icon="camera-outline"
                onPress={() => {
                  void requestPermission();
                }}
              />
            ) : null}
          </Card>
        )}

        <Card elevated style={{ gap: spacing.md }}>
          <View style={{ gap: 2 }}>
            <Text style={[typography.heading, { color: colors.text }]}>
              Manual Barcode Entry
            </Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Type or paste a barcode for emulator testing
            </Text>
          </View>

          <Input
            label="Barcode"
            placeholder="e.g. 8901234567890"
            leftIcon="barcode-outline"
            autoCapitalize="none"
            value={manualCode}
            onChangeText={(text) => {
              if (manualError) setManualError(null);
              setManualCode(text);
            }}
            error={manualError ?? undefined}
          />

          <View style={styles.chipRow}>
            <Chip
              label="Demo: 8901234567890 (Tea Pack)"
              icon="flash-outline"
              onPress={() => setManualCode('8901234567890')}
            />
          </View>

          <Button
            label="Use Code"
            icon="checkmark-outline"
            fullWidth
            onPress={() => finishWithCode(manualCode)}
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
  cameraBox: {
    height: 300,
    overflow: 'hidden',
    borderWidth: 1,
    position: 'relative',
    backgroundColor: '#000000',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  scanFrame: {
    width: 230,
    height: 130,
    borderWidth: 2,
    borderColor: '#14B8A6',
    backgroundColor: 'rgba(20, 184, 166, 0.08)',
  },
  overlayHint: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    overflow: 'hidden',
  },
  torchBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  permCard: {
    alignItems: 'center',
  },
  permIcon: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
