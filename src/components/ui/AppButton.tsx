import { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { AppText as Text } from './AppText';
import { colors } from '../../theme/colors';
import { shadows } from '../../theme/shadows';

export function AppButton({ label, onPress, loading = false, disabled = false, variant = 'primary', icon }: { label: string; onPress(): void; loading?: boolean; disabled?: boolean; variant?: 'primary' | 'secondary' | 'danger'; icon?: ReactNode; }) {
  const isDisabled = disabled || loading;
  const indicatorColor = variant === 'secondary' ? colors.primary : colors.white;
  return <Pressable accessibilityRole="button" disabled={isDisabled} onPress={onPress} style={({ pressed }) => [styles.button, variant === 'secondary' && styles.secondary, variant === 'danger' && styles.danger, disabled && styles.disabled, pressed && styles.pressed]}>
    {loading ? <ActivityIndicator color={indicatorColor} /> : <>{icon}<Text style={[styles.label, variant === 'secondary' && styles.secondaryLabel, disabled && styles.disabledLabel]}>{label}</Text></>}
  </Pressable>;
}

const styles = StyleSheet.create({ button: { minHeight: 52, borderRadius: 26, backgroundColor: colors.primary, boxShadow: shadows.button, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10, paddingHorizontal: 20 }, secondary: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.fieldBorder, boxShadow: 'none' }, danger: { backgroundColor: colors.danger, boxShadow: 'none' }, label: { color: colors.white, fontSize: 16, fontWeight: '500' }, secondaryLabel: { color: colors.primary }, disabled: { backgroundColor: colors.panel, borderColor: colors.panel, boxShadow: 'none' }, disabledLabel: { color: colors.textMuted }, pressed: { opacity: 0.82 } });
