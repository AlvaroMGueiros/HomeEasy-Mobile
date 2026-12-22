import { NavigationProp, useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useRef, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { Pressable } from '../components/ui/Pressable';

import { AppText as Text } from '../components/ui/AppText';
import { apiRequest } from '../api/api-client';
import { IconButton } from '../components/ui/IconButton';
import { Screen } from '../components/ui/Screen';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StateView } from '../components/ui/StateView';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { shadows } from '../theme/shadows';
import { Notification } from '../types/api';
import { formatMoment } from '../utils/date';
import { formatCount } from '../utils/number';
import { resolveNotificationAction } from '../utils/notification-action';

export function NotificationsScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [markingAll, setMarkingAll] = useState(false);
  const mutationVersion = useRef(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      const version = mutationVersion.current;
      apiRequest<Notification[]>('/notifications')
        .then(notifications => { if (active && version === mutationVersion.current) { setItems(notifications); setError(''); } })
        .catch(currentError => { if (active && version === mutationVersion.current) setError(currentError.message); })
        .finally(() => { if (active) setLoading(false); });
      return () => { active = false; };
    }, [])
  );

  async function markAllRead() {
    if (markingAll || loading) return;
    setMarkingAll(true);
    mutationVersion.current += 1;
    try {
      const response = await apiRequest<{ readAt: string }>('/notifications/read-all', { method: 'PATCH' });
      setItems(current => current.map(notification => notification.readAt ? notification : { ...notification, readAt: response.readAt }));
      setError('');
    } catch (currentError) {
      Alert.alert('Não foi possível marcar as notificações', currentError instanceof Error ? currentError.message : 'Confira sua conexão e tente novamente.');
    } finally {
      setMarkingAll(false);
    }
  }

  async function open(item: Notification) {
    if (!item.readAt) {
      try {
        const updated = await apiRequest<Notification>(`/notifications/${item.id}/read`, { method: 'PATCH' });
        mutationVersion.current += 1;
        setItems(current => current.map(notification => (notification.id === item.id ? updated : notification)));
      } catch {
        // ignora erro ao marcar como lida
      }
    }

    const action = resolveNotificationAction(item.actionUrl);
    if (action.type === 'request') {
      navigation.navigate('RequestDetail', { requestId: action.id });
    } else if (action.type === 'order') {
      navigation.navigate('OrderDetail', { orderId: action.id });
    } else if (action.type === 'conversations') {
      navigation.navigate('App', { screen: 'Conversations' });
    } else if (action.type === 'professional') {
      navigation.navigate('Professional', { professionalId: action.id });
    } else {
      navigation.navigate('App', { screen: 'Requests' });
    }
  }

  const unreadCount = items.filter(notification => !notification.readAt).length;
  return (
    <Screen>
      <SectionHeader title="Notificações" action={<IconButton icon="settings" label="Configurar avisos" onPress={() => navigation.navigate('NotificationPreferences')} />} />
      {unreadCount > 0 && <View style={styles.toolbar}><Text style={styles.body}>{formatCount(unreadCount, 'nova', 'novas')}</Text><Pressable feedback="opacity" hitSlop={10} disabled={loading || markingAll} onPress={() => void markAllRead()}><Text style={styles.link}>{markingAll ? 'Marcando…' : 'Marcar todas como lidas'}</Text></Pressable></View>}
      {loading && <StateView loading message="Carregando notificações..." />}
      {Boolean(error) && <StateView icon="alert-circle" title="Notificações indisponíveis" message={error} />}
      {!loading && !error && !items.length && (
        <StateView art="correio" title="Nenhuma notificação" message="Propostas, mensagens e mudanças de horário aparecem aqui." />
      )}
      {items.length > 0 && <View style={styles.list}>{items.map((item, index) => (
        <Pressable
          key={item.id}
          onPress={() => open(item)}
          feedback="opacity"
          accessibilityLabel={`${item.readAt ? '' : 'Nova. '}${item.title}. ${item.body}`}
          style={[styles.row, index > 0 && styles.separated]}
        >
          <View style={styles.titleRow}>{!item.readAt && <View style={styles.dot} />}<Text style={[styles.title, Boolean(item.readAt) && styles.readTitle]}>{item.title}</Text><Text style={styles.date}>{formatMoment(item.createdAt)}</Text></View>
          <Text style={styles.body}>{item.body}</Text>
        </Pressable>
      ))}</View>}
    </Screen>
  );
}

const styles = StyleSheet.create({
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  link: { color: colors.primary, fontSize: 14, fontWeight: '500' },
  list: { paddingHorizontal: 18, borderRadius: 20, backgroundColor: colors.surface, boxShadow: shadows.card },
  row: { gap: 4, paddingVertical: 14 },
  separated: { borderTopWidth: 1, borderTopColor: colors.line },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  title: { flex: 1, color: colors.text, fontSize: 15, lineHeight: 21, fontWeight: '600' },
  readTitle: { fontWeight: '400' },
  body: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  date: { color: colors.textMuted, fontSize: 13 }
});
