import { Ionicons } from '@expo/vector-icons';
import { type ComponentProps, type ComponentRef, type Ref, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import { useAppTheme } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface InputProps extends TextInputProps {
  label?: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  leftIcon?: IconName;
  rightIcon?: IconName;
  onRightIconPress?: () => void;
  inputRef?: Ref<ComponentRef<typeof TextInput>>;
  pill?: boolean;
}

export function Input({
  label,
  required = false,
  error,
  helperText,
  leftIcon,
  rightIcon,
  onRightIconPress,
  inputRef,
  pill = false,
  onFocus,
  onBlur,
  style,
  ...props
}: InputProps) {
  const { colors, radius, spacing, typography } = useAppTheme();
  const [isFocused, setIsFocused] = useState(false);

  const borderColor = error
    ? colors.danger
    : isFocused
      ? colors.primary
      : colors.border;

  return (
    <View style={{ gap: spacing.xs }}>
      {label ? (
        <Text style={[typography.label, { color: colors.text }]}>
          {label}
          {required ? (
            <Text style={{ color: colors.danger }}> *</Text>
          ) : null}
        </Text>
      ) : null}
      <View
        style={[
          styles.field,
          {
            backgroundColor: colors.surface,
            borderColor,
            borderRadius: pill ? radius.full : radius.md,
            paddingHorizontal: pill ? spacing.lg : spacing.md,
            gap: spacing.sm,
          },
        ]}>
        {leftIcon ? (
          <Ionicons
            name={leftIcon}
            size={18}
            color={isFocused ? colors.primary : colors.textMuted}
          />
        ) : null}
        <TextInput
          ref={inputRef}
          placeholderTextColor={colors.textMuted}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          style={[
            styles.input,
            {
              color: colors.text,
              paddingVertical: spacing.md,
            },
            style,
          ]}
          {...props}
        />
        {rightIcon ? (
          onRightIconPress ? (
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={onRightIconPress}
              style={({ pressed }) => pressed && styles.iconPressed}>
              <Ionicons
                name={rightIcon}
                size={20}
                color={colors.textSecondary}
              />
            </Pressable>
          ) : (
            <Ionicons name={rightIcon} size={18} color={colors.textMuted} />
          )
        ) : null}
      </View>
      {error ? (
        <Text style={[typography.caption, { color: colors.danger }]}>
          {error}
        </Text>
      ) : helperText ? (
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          {helperText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    minHeight: 46,
  },
  input: {
    flex: 1,
    fontSize: 15,
  },
  iconPressed: {
    opacity: 0.65,
  },
});
