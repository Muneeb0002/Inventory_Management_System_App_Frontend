import { create } from 'zustand';

export type ScannerTarget = 'inventory' | 'product-form' | 'pos';

export interface ScanResult {
  target: ScannerTarget;
  code: string;
  scannedAt: number;
}

interface ScannerState {
  lastScan: ScanResult | null;
  setScanResult: (target: ScannerTarget, code: string) => void;
  clearScanResult: () => void;
}

export const useScannerStore = create<ScannerState>((set) => ({
  lastScan: null,
  setScanResult: (target, code) =>
    set({
      lastScan: {
        target,
        code: code.trim(),
        scannedAt: Date.now(),
      },
    }),
  clearScanResult: () => set({ lastScan: null }),
}));
