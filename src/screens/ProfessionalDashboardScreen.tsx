import { NavigationProp, useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Pressable } from '../components/ui/Pressable';

import { AppText as Text } from '../components/ui/AppText';
import { apiRequest } from '../api/api-client';
import { AppButton } from '../components/ui/AppButton';
import { Screen } from '../components/ui/Screen';
import { SectionHeader } from '../components/ui/SectionHeader';
import { ServiceIcon } from '../components/ui/ServiceIcon';
import { StateView } from '../components/ui/StateView';
import { StatusBadge } from '../components/ui/StatusBadge';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { shadows } from '../theme/shadows';
import { Order, Proposal } from '../types/api';
import { formatCurrency } from '../utils/currency';
import { formatAppointment } from '../utils/date';
import { formatCount } from '../utils/number';
import { calculateProfessionalDashboard, findUpcomingOrders } from '../utils/professional-dashboard';

export function ProfessionalDashboardScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    Promise.all([
      apiRequest<Proposal[]>('/marketplace/proposals/me').catch(() => []),
      apiRequest<Order[]>('/marketplace/orders/me')
    ])
      .then(([proposalList, orderList]) => { setProposals(proposalList); setOrders(orderList); })
      .catch(() => setError('Confira sua conexão e tente de novo.'))
      .finally(() => setLoading(false));
  }, []);
  useFocusEffect(load);

  const metrics = calculateProfessionalDashboard(proposals, orders);
  const [nextOrder, ...otherOrders] = findUpcomingOrders(orders);

  return <Screen>
    <SectionHeader title="Painel profissional" />
    {loading && <StateView loading message="Carregando seus resultados" />}
    {Boolean(error) && <StateView icon="alert-circle" title="Painel indisponível" message={error} onAction={load} />}
    {!loading && !error && <>
      {nextOrder
        ? <View style={styles.card}>
          <Text style={styles.cardTitle}>Próximo atendimento</Text>
          <View style={styles.orderRow}><ServiceIcon serviceName={nextOrder.request.service?.name || ''} size={56} /><View style={styles.grow}><Text style={styles.orderTitle}>{nextOrder.request.service?.name || 'Serviço'}</Text><Text style={styles.meta}>{formatAppointment(nextOrder.scheduledAt)}</Text><Text style={styles.meta}>{nextOrder.request.city}, {nextOrder.request.state}</Text></View></View>
          <AppButton label="Ver atendimento" onPress={() => navigation.navigate('OrderDetail', { orderId: nextOrder.id })} />
        </View>
        : <View style={styles.card}><StateView art="prancheta" title="Nenhum atendimento agendado" message="Envie orçamentos para os pedidos da sua região." actionLabel="Ver oportunidades" onAction={() => navigation.navigate('Opportunities')} /></View>}

      {otherOrders.length > 0 && <View style={styles.card}>
        <Text style={styles.cardTitle}>Depois deste</Text>
        <View>{otherOrders.map((order, index) => <Pressable key={order.id} feedback="opacity" style={[styles.listRow, index > 0 && styles.separated]} onPress={() => navigation.navigate('OrderDetail', { orderId: order.id })}><View style={styles.grow}><Text style={styles.rowTitle}>{order.request.service?.name || 'Serviço'}</Text><Text style={styles.meta}>{formatAppointment(order.scheduledAt)}</Text></View><StatusBadge status={order.status} /></Pressable>)}</View>
      </View>}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Recebido</Text>
        <View><Text style={styles.figure}>{formatCurrency(metrics.grossRevenue)}</Text><Text style={styles.meta}>em {formatCount(metrics.completedOrders, 'serviço concluído', 'serviços concluídos')}, {formatCount(metrics.activeOrders, 'em aberto', 'em aberto')}</Text></View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Propostas enviadas</Text>
        {metrics.conversionRate === null
          ? <Text style={styles.meta}>{metrics.proposalsSent ? 'A taxa aparece depois da primeira resposta de um cliente.' : 'Você ainda não enviou propostas.'}</Text>
          : <>
            <View style={styles.rate}><Text style={styles.figure}>{metrics.conversionRate}%</Text><Text style={styles.rateCopy}>aceitas, {metrics.proposalsAccepted} de {formatCount(metrics.proposalsDecided, 'respondida', 'respondidas')}</Text></View>
            <View style={styles.meter} accessible accessibilityLabel={`${metrics.conversionRate}% das propostas respondidas foram aceitas`}><View style={[styles.meterFill, { width: `${metrics.conversionRate}%` }]} /></View>
          </>}
        {metrics.proposalsSent > 0 && <View style={styles.numbers}>
          <Metric label="Aguardando" value={metrics.proposalsPending} /><Metric label="Aceitas" value={metrics.proposalsAccepted} /><Metric label="Encerradas" value={metrics.proposalsDecided - metrics.proposalsAccepted} />
        </View>}
      </View>

      <View style={styles.actions}>{nextOrder && <AppButton label="Ver oportunidades" variant="secondary" onPress={() => navigation.navigate('Opportunities')} />}<AppButton label="Ajustar minha agenda" variant="secondary" onPress={() => navigation.navigate('Schedule')} /></View>
    </>}
  </Screen>;
}

function Metric({ label, value }: { label: string; value: number }) { return <View style={styles.metric}><Text style={styles.meta}>{label}</Text><Text style={styles.metricValue}>{value}</Text></View>; }

const styles = StyleSheet.create({
  card: { gap: 14, padding: 18, borderRadius: 20, backgroundColor: colors.surface, boxShadow: shadows.card },
  cardTitle: { color: colors.text, fontSize: 16, fontWeight: '500' },
  grow: { flex: 1, gap: 2 },
  orderRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  orderTitle: { color: colors.text, fontSize: 18, lineHeight: 24, fontWeight: '500' },
  meta: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  listRow: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  separated: { borderTopWidth: 1, borderTopColor: colors.line },
  rowTitle: { color: colors.text, fontSize: 15, fontWeight: '500' },
  figure: { color: colors.text, fontSize: 34, lineHeight: 42, fontWeight: '500', letterSpacing: -0.8, fontVariant: ['tabular-nums'] },
  rate: { flexDirection: 'row', alignItems: 'baseline', gap: 10 },
  rateCopy: { flex: 1, color: colors.textMuted, fontSize: 14 },
  meter: { height: 8, borderRadius: 4, overflow: 'hidden', backgroundColor: colors.panel },
  meterFill: { height: 8, borderRadius: 4, backgroundColor: colors.primary },
  numbers: { flexDirection: 'row', gap: 12, paddingTop: 14, borderTopWidth: 1, borderTopColor: colors.line },
  metric: { flex: 1, gap: 2 },
  metricValue: { color: colors.text, fontSize: 18, fontWeight: '500', fontVariant: ['tabular-nums'] },
  actions: { gap: 10 },
});
