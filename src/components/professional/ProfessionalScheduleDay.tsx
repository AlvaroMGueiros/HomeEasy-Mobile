import { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { AppText as Text } from '../ui/AppText';
import { colors } from '../../theme/colors';
import { Schedule } from '../../types/api';
import { AppIcon } from '../ui/AppIcon';
import { Pressable } from '../ui/Pressable';
import { TimePickerField } from '../ui/TimePickerField';

interface ProfessionalScheduleDayProps {
  label: string;
  periods: Schedule['periods'];
  disabled: boolean;
  onChange(periods: Schedule['periods']): void;
  weekday: number;
}

/** Uma linha por dia: o horário fica à vista e a edição abre ao tocar. */
export function ProfessionalScheduleDay({ label, periods, disabled, onChange, weekday }: ProfessionalScheduleDayProps) {
  const [expanded, setExpanded] = useState(false);
  const open = expanded && periods.length > 0;
  const summary = periods.map(period => period.startTime && period.endTime ? `${period.startTime.slice(0, 5)} às ${period.endTime.slice(0, 5)}` : 'horário a escolher').join(', ');

  function updateTime(index: number, key: 'startTime' | 'endTime', value: string) {
    onChange(periods.map((period, periodIndex) => periodIndex === index ? { ...period, [key]: value } : period));
  }

  return <View style={styles.day}>
    <View style={styles.header}>
      <Pressable feedback="opacity" disabled={!periods.length} accessibilityLabel={`${label}: ${summary || 'folga'}`} accessibilityHint="Abre os horários do dia" accessibilityState={{ expanded: open }} onPress={() => setExpanded(current => !current)} style={styles.heading}>
        <Text style={styles.name}>{label}</Text>
        <View style={styles.summary}><Text style={[styles.hours, !periods.length && styles.off]}>{summary || 'Folga'}</Text>{periods.length > 0 && <AppIcon name={open ? 'chevron-up' : 'chevron-down'} size={14} color={colors.textMuted} />}</View>
      </Pressable>
      <Switch accessibilityLabel={`Atendimento em ${label}`} disabled={disabled} value={periods.length > 0} trackColor={{ false: colors.fieldBorder, true: colors.primary }} thumbColor={colors.white} onValueChange={available => onChange(available ? [{ weekday, startTime: '08:00', endTime: '18:00' }] : [])} />
    </View>
    {open && <View style={styles.editor}>
      {periods.map((period, index) => <View key={index} style={styles.interval}>
        <View style={styles.time}><TimePickerField label="Começa às" value={period.startTime} onChange={value => updateTime(index, 'startTime', value)} disabled={disabled} /></View>
        <View style={styles.time}><TimePickerField label="Termina às" value={period.endTime} onChange={value => updateTime(index, 'endTime', value)} disabled={disabled} /></View>
        {periods.length > 1 && <Pressable disabled={disabled} accessibilityLabel={`Remover o ${index + 1}º horário de ${label}`} onPress={() => onChange(periods.filter((_, periodIndex) => periodIndex !== index))} style={styles.remove}><AppIcon name="trash-2" size={18} color={colors.textMuted} /></Pressable>}
      </View>)}
      {periods.length < 6 && <Pressable feedback="opacity" disabled={disabled} onPress={() => onChange([...periods, { weekday, startTime: '', endTime: '' }])} style={styles.add}><AppIcon name="plus" size={16} color={colors.primary} /><Text style={styles.addLabel}>Outro horário neste dia</Text></Pressable>}
    </View>}
  </View>;
}

const styles = StyleSheet.create({
  day: { borderBottomWidth: 1, borderBottomColor: colors.line },
  header: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12 },
  heading: { flex: 1, minHeight: 64, justifyContent: 'center', gap: 2 },
  name: { color: colors.text, fontSize: 16, fontWeight: '500' },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  hours: { color: colors.textMuted, fontSize: 14, fontVariant: ['tabular-nums'] },
  off: { color: colors.textMuted },
  editor: { gap: 12, paddingBottom: 16 },
  interval: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  time: { flex: 1 },
  remove: { width: 44, height: 50, alignItems: 'center', justifyContent: 'center' },
  add: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8 },
  addLabel: { color: colors.primary, fontSize: 14, fontWeight: '500' },
});
