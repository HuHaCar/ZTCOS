import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { BackIcon } from './CosIcons';
import { colors } from '../theme';

export type Tone = 'blue' | 'red' | 'orange' | 'yellow' | 'green' | 'cyan' | 'gray' | 'purple';

export const TONES: Record<Tone, { bg: string; text: string }> = {
  blue: { bg: '#EAF1FF', text: '#4A7CF7' },
  red: { bg: '#FDEBEA', text: '#E86A65' },
  orange: { bg: '#FFF0E3', text: '#EF8A3A' },
  yellow: { bg: '#FFF3D9', text: '#DE9B1B' },
  green: { bg: '#E6F8EF', text: '#24A96B' },
  cyan: { bg: '#E3F8F4', text: '#1AAE9D' },
  gray: { bg: '#F0F1F4', text: '#6E737F' },
  purple: { bg: '#EEE9FF', text: '#7A5CF0' },
};

// ---------- Toast ----------

type ToastContextValue = { show: (message: string) => void };
const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback(
    (msg: string) => {
      setMessage(msg);
      if (timer.current) {
        clearTimeout(timer.current);
      }
      Animated.timing(opacity, { toValue: 1, duration: 150, useNativeDriver: true }).start();
      timer.current = setTimeout(() => {
        Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }).start(() =>
          setMessage(null),
        );
      }, 1800);
    },
    [opacity],
  );

  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current);
      }
    },
    [],
  );

  const value = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {message ? (
        <Animated.View pointerEvents="none" style={[styles.toast, { opacity }]}>
          <Text style={styles.toastText}>{message}</Text>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside ToastProvider');
  }
  return ctx;
}

// ---------- Badges ----------

export function TagPill({
  label,
  tone = 'blue',
  size = 'md',
}: {
  label: string;
  tone?: Tone;
  size?: 'sm' | 'md';
}) {
  const palette = TONES[tone];
  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: palette.bg },
        size === 'sm' && styles.pillSmall,
      ]}>
      <Text style={[styles.pillText, { color: palette.text }, size === 'sm' && styles.pillTextSmall]}>
        {label}
      </Text>
    </View>
  );
}

/** Angle-cut status ribbon used for 已结束/未开始/谈判/搁置/下降. */
export function RibbonBadge({ label, tone = 'blue' }: { label: string; tone?: Tone }) {
  const palette = tone === 'blue' ? { bg: '#3488F6', text: '#FFFFFF' } : { bg: '#20C2AC', text: '#FFFFFF' };
  if (tone === 'green') {
    palette.bg = '#27C0A8';
  }
  return (
    <View style={[styles.ribbon, { backgroundColor: palette.bg }]}>
      {/* Left inward notch makes the tag read like a chevron ribbon. */}
      <View style={[styles.ribbonNotch, { borderRightColor: '#FFFFFF' }]} />
      <Text style={[styles.ribbonText, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

// ---------- Layout helpers ----------

export function ScreenHeader({
  title,
  onBack,
  right,
  dark = false,
}: {
  title: string;
  onBack?: () => void;
  right?: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={onBack} hitSlop={12} style={styles.headerSide} disabled={!onBack}>
        {onBack ? <BackIcon size={24} color={dark ? '#FFFFFF' : '#2B2E38'} /> : null}
      </TouchableOpacity>
      <Text style={[styles.headerTitle, dark && { color: '#FFFFFF' }]} numberOfLines={1}>
        {title}
      </Text>
      <View style={[styles.headerSide, { alignItems: 'flex-end' }]}>{right}</View>
    </View>
  );
}

export function PrimaryButton({
  title,
  onPress,
  disabled,
  style,
}: {
  title: string;
  onPress?: () => void;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled}
      style={[styles.primaryBtn, disabled && { opacity: 0.5 }, style]}>
      <Text style={styles.primaryBtnText}>{title}</Text>
    </TouchableOpacity>
  );
}

export function FormInput({
  label,
  required,
  multiline,
  ...inputProps
}: TextInputProps & { label: string; required?: boolean }) {
  return (
    <View style={styles.formItem}>
      <Text style={styles.formLabel}>
        {label}
        {required ? <Text style={{ color: colors.danger }}> *</Text> : null}
      </Text>
      <TextInput
        placeholderTextColor="#B6BAC5"
        multiline={multiline}
        style={[styles.formInput, multiline && styles.formInputMultiline]}
        textAlignVertical={multiline ? 'top' : 'center'}
        {...inputProps}
      />
    </View>
  );
}

export function ChipSelect<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.formItem}>
      <Text style={styles.formLabel}>{label}</Text>
      <View style={styles.chipRow}>
        {options.map(opt => {
          const active = opt === value;
          return (
            <TouchableOpacity
              key={opt}
              activeOpacity={0.8}
              onPress={() => onChange(opt)}
              style={[styles.chip, active && styles.chipActive]}>
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export function EmptyState({ text }: { text: string }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    bottom: 120,
    alignSelf: 'center',
    backgroundColor: 'rgba(28,32,44,0.88)',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    maxWidth: '82%',
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 14,
    textAlign: 'center',
  },
  pill: {
    borderRadius: 11,
    paddingHorizontal: 10,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  pillSmall: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '500',
  },
  pillTextSmall: {
    fontSize: 12,
  },
  ribbon: {
    height: 26,
    paddingLeft: 18,
    paddingRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  ribbonNotch: {
    position: 'absolute',
    left: -1,
    top: 3,
    width: 0,
    height: 0,
    borderTopWidth: 10,
    borderBottomWidth: 10,
    borderRightWidth: 11,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  ribbonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  header: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF',
  },
  headerSide: {
    width: 44,
    height: 44,
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '600',
    color: '#1F232E',
  },
  primaryBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: '#1677FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 1,
  },
  formItem: {
    marginBottom: 18,
  },
  formLabel: {
    fontSize: 14,
    color: '#4B505C',
    fontWeight: '500',
    marginBottom: 8,
  },
  formInput: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: '#F5F6FA',
    borderWidth: 1,
    borderColor: '#E9EBF1',
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: '#1F232E',
  },
  formInputMultiline: {
    minHeight: 96,
    paddingTop: 12,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#F3F4F8',
    borderWidth: 1,
    borderColor: '#F3F4F8',
  },
  chipActive: {
    backgroundColor: '#EAF2FF',
    borderColor: '#8FB6FF',
  },
  chipText: {
    fontSize: 14,
    color: '#5C626E',
  },
  chipTextActive: {
    color: '#1677FF',
    fontWeight: '600',
  },
  empty: {
    paddingVertical: 70,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#A0A4AE',
  },
});
