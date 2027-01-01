import {
  StyleSheet,
  Text,
  type StyleProp,
  type TextStyle,
} from 'react-native';

import { useAppTheme } from '@/theme';
import { formatCurrency } from '@/utils/format';

export type CurrencySize = 'sm' | 'md' | 'lg' | 'xl';
export type CurrencyTone =
  | 'default'
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger';

interface CurrencyTextProps {
  amount: number | string;
  size?: CurrencySize;
  tone?: CurrencyTone;
  style?: StyleProp<TextStyle>;
}

const SIZE_MAP: Record<CurrencySize, { fontSize: number; lineHeight: number }> =
  {
    sm: { fontSize: 13, lineHeight: 18 },
    md: { fontSize: 15, lineHeight: 20 },
    lg: { fontSize: 19, lineHeight: 24 },
    xl: { fontSize: 24, lineHeight: 30 },
  };

export function CurrencyText({
  amount,
  size = 'md',
  tone = 'default',
  style,
}: CurrencyTextProps) {
  const { colors } = useAppTheme();

  const color = {
    default: colors.text,
    primary: colors.primary,
    success: colors.success,
    warning: colors.warning,
    danger: colors.danger,
  }[tone];

  return (
    <Text
      style={[
        styles.base,
        SIZE_MAP[size],
        { color },
        style,
      ]}>
      {formatCurrency(amount)}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
