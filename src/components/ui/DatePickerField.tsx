import DateTimePicker from '@expo/ui/community/datetime-picker';
import { AppIcon } from './AppIcon';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Pressable } from './Pressable';

import { AppText as Text } from './AppText';
import { colors } from '../../theme/colors';
import { shadows } from '../../theme/shadows';
import { formatIsoDate, formatIsoDateForDisplay, parseIsoDate } from '../../utils/date';

interface DatePickerFieldProps {
  label: string;
  value: string;
  onChange(value: string): void;
  minimumDate?: Date;
  maximumDate?: Date;
  clearable?: boolean;
}

export function DatePickerField({ label, value, onChange, minimumDate, maximumDate, clearable = false }: DatePickerFieldProps) {
  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const selectedDate = parseIsoDate(value) || minimumDate || new Date();

  function selectDate(date: Date) {
    onChange(formatIsoDate(date));
    setIsPickerVisible(false);
  }

  return <View style={styles.field}>
    <Text style={styles.label}>{label}</Text>
    <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${formatIsoDateForDisplay(value)}`} onPress={() => setIsPickerVisible(true)} style={styles.trigger}>
      <AppIcon name="calendar" size={19} color={colors.primary} />
      <Text style={[styles.value, !value && styles.placeholder]}>{formatIsoDateForDisplay(value)}</Text>
      <AppIcon name="chevron-down" size={18} color={colors.textMuted} />
    </Pressable>
    {clearable && Boolean(value) && <Pressable accessibilityRole="button" onPress={() => onChange('')} style={styles.clear}><Text style={styles.clearLabel}>Deixar a data para combinar depois</Text></Pressable>}
    {isPickerVisible && <DateTimePicker
      value={selectedDate}
      mode="date"
      display="calendar"
      presentation="dialog"
      minimumDate={minimumDate}
      maximumDate={maximumDate}
      accentColor={colors.primary}
      positiveButton={{ label: 'Confirmar' }}
      negativeButton={{ label: 'Cancelar' }}
      onValueChange={(_, date) => selectDate(date)}
      onDismiss={() => setIsPickerVisible(false)}
    />}
  </View>;
}

const styles = StyleSheet.create({
  field: { gap: 8 },
  label: { color: colors.text, fontWeight: '800' },
  trigger: { minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderRadius: 14, backgroundColor: colors.surface, boxShadow: shadows.card },
  value: { flex: 1, color: colors.text, fontSize: 15 },
  placeholder: { color: colors.textMuted },
  clear: { minHeight: 44, justifyContent: 'center' }, clearLabel: { color: colors.primary, fontSize: 13, fontWeight: '700' }
});
