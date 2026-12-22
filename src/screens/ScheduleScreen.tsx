import { useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { AppText as Text } from '../components/ui/AppText';
import { apiRequest } from '../api/api-client';
import { ProfessionalScheduleDay } from '../components/professional/ProfessionalScheduleDay';
import { AppButton } from '../components/ui/AppButton';
import { DatePickerField } from '../components/ui/DatePickerField';
import { Screen } from '../components/ui/Screen';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StateView } from '../components/ui/StateView';
import { Pressable } from '../components/ui/Pressable';
import { colors } from '../theme/colors';
import { shadows } from '../theme/shadows';
import { Schedule } from '../types/api';
import { formatIsoDateForDisplay } from '../utils/date';
import { formatCount } from '../utils/number';
import { normalizeProfessionalSchedule, professionalWeekdays, validateProfessionalSchedule } from '../utils/professionalSchedule';

export function ScheduleScreen() {
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [blockedDate, setBlockedDate] = useState('');

  async function loadSchedule() {
    setLoading(true); setError('');
    try {
      const savedSchedule = await apiRequest<Schedule>('/schedules/me');
      setSchedule(normalizeProfessionalSchedule(savedSchedule));
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Não foi possível consultar sua disponibilidade.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { void loadSchedule(); }, []);

  function updateDay(weekday: number, periods: Schedule['periods']) {
    setSchedule(current => current ? { ...current, periods: [...current.periods.filter(period => period.weekday !== weekday), ...periods] } : current);
  }

  function applyBusinessHours() {
    Alert.alert('Aplicar horário comercial?', 'Os horários da semana serão substituídos por segunda a sexta, das 08:00 às 18:00. Os bloqueios de datas serão mantidos.', [{ text: 'Cancelar', style: 'cancel' }, { text: 'Aplicar', onPress: () => setSchedule(current => current ? { ...current, periods: [1, 2, 3, 4, 5].map(weekday => ({ weekday, startTime: '08:00', endTime: '18:00' })) } : current) }]);
  }

  function blockDate() {
    if (!blockedDate || !schedule) return;
    if (schedule.exceptions.some(exception => exception.date.slice(0, 10) === blockedDate)) { Alert.alert('Data já configurada', 'Esta data já está na sua agenda. Remova o registro existente antes de adicionar outro.'); return; }
    if (schedule.exceptions.length >= 120) { Alert.alert('Limite de datas', 'Você já adicionou 120 datas especiais. Remova uma das datas listadas para adicionar outra.'); return; }
    setSchedule({ ...schedule, exceptions: [...schedule.exceptions, { date: blockedDate, isUnavailable: true }] });
    setBlockedDate('');
  }

  async function saveSchedule() {
    if (!schedule || saving) return;
    const validationError = validateProfessionalSchedule(schedule);
    if (validationError) { Alert.alert('Revise os horários', validationError); return; }
    setSaving(true);
    try {
      await apiRequest('/schedules/me', { method: 'PUT', body: JSON.stringify(normalizeProfessionalSchedule(schedule)) });
      Alert.alert('Agenda atualizada', 'Seus horários e bloqueios de datas foram salvos.');
    } catch (failure) { Alert.alert('Agenda não salva', failure instanceof Error ? failure.message : 'Não foi possível salvar seus horários e bloqueios.'); }
    finally { setSaving(false); }
  }

  if (!schedule) return <Screen><StateView loading={loading} title="Agenda indisponível" message={error || 'Carregando disponibilidade...'} onAction={error ? loadSchedule : undefined} /></Screen>;
  const availableDays = new Set(schedule.periods.map(period => period.weekday)).size;
  return <Screen>
    <SectionHeader title="Sua semana de trabalho" description={availableDays ? `Você atende ${formatCount(availableDays, 'dia', 'dias')} por semana.` : 'Escolha os dias em que você atende.'} />
    <View style={styles.week}>{professionalWeekdays.map((label, weekday) => <ProfessionalScheduleDay key={weekday} label={label} weekday={weekday} periods={schedule.periods.filter(period => period.weekday === weekday)} disabled={saving} onChange={periods => updateDay(weekday, periods)} />)}
      <Pressable feedback="opacity" disabled={saving} onPress={applyBusinessHours} style={styles.preset}><Text style={styles.link}>Usar segunda a sexta, das 8h às 18h</Text></Pressable>
    </View>
    <Text style={styles.heading}>Folgas e datas especiais</Text>
    {!saving && <DatePickerField label="Dia sem atendimento" value={blockedDate} onChange={setBlockedDate} minimumDate={new Date()} />}
    <AppButton label="Bloquear esta data" variant="secondary" disabled={!blockedDate || saving} onPress={blockDate} />
    {schedule.exceptions.map(exception => <View key={exception.date} style={styles.exception}><View style={styles.grow}><Text style={styles.date}>{formatIsoDateForDisplay(exception.date.slice(0, 10))}</Text><Text style={styles.help}>{exception.isUnavailable ? 'Sem atendimento' : `${exception.startTime?.slice(0, 5)} às ${exception.endTime?.slice(0, 5)}`}</Text></View><Pressable feedback="opacity" disabled={saving} hitSlop={8} accessibilityLabel={`Remover ${formatIsoDateForDisplay(exception.date.slice(0, 10))} da agenda`} onPress={() => setSchedule(current => current ? { ...current, exceptions: current.exceptions.filter(currentException => currentException.date !== exception.date) } : current)}><Text style={styles.link}>Remover</Text></Pressable></View>)}
    <AppButton label="Salvar meus horários" loading={saving} onPress={() => { if (!schedule.periods.length) Alert.alert('Salvar sem horários?', 'Seu perfil ficará sem horários semanais de atendimento.', [{ text: 'Cancelar', style: 'cancel' }, { text: 'Salvar', onPress: () => void saveSchedule() }]); else void saveSchedule(); }} />
  </Screen>;
}

const styles = StyleSheet.create({
  week: { paddingHorizontal: 18, borderRadius: 20, backgroundColor: colors.surface, boxShadow: shadows.card },
  preset: { minHeight: 52, justifyContent: 'center' }, link: { color: colors.primary, fontSize: 14, fontWeight: '500' },
  heading: { marginTop: 8, color: colors.text, fontSize: 18, fontWeight: '500' }, help: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  exception: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 16, backgroundColor: colors.surface, boxShadow: shadows.card }, grow: { flex: 1, gap: 2 }, date: { color: colors.text, fontSize: 15, fontWeight: '500' },
});
