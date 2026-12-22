import { NavigationProp, RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { AppText as Text } from '../components/ui/AppText';
import { apiRequest } from '../api/api-client';
import { useAuth } from '../auth/AuthContext';
import { AppButton } from '../components/ui/AppButton';
import { ChoiceChips } from '../components/ui/ChoiceChips';
import { PrivateMediaImage } from '../components/ui/PrivateMediaImage';
import { Screen } from '../components/ui/Screen';
import { VerifiedSeal } from '../components/ui/VerifiedSeal';
import { StateView } from '../components/ui/StateView';
import { UserAvatar } from '../components/ui/UserAvatar';
import { ProposalComparison } from '../components/professional/ProposalComparison';
import { resolveProfessionalVerification } from '../utils/professionalVerification';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { shadows } from '../theme/shadows';
import { Conversation, Order, Proposal, ServiceRequest } from '../types/api';
import { formatOrderPaymentMethods, formatServiceDuration } from '../utils/orderDetails';
import { formatCurrency } from '../utils/currency';
import { calculateProposalTotal, ProposalSort, resolveProposalStatusLabel, resolveProposalValidity, sortProposals } from '../utils/proposal';
import { resolveEnumLabel, resolveStatusLabel } from '../utils/status';

export function RequestDetailScreen() {
  const { params } = useRoute<RouteProp<RootStackParamList, 'RequestDetail'>>();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { user } = useAuth();
  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [comparing, setComparing] = useState(false);
  const [proposalSort, setProposalSort] = useState(ProposalSort.LowestPrice);
  const [error, setError] = useState('');

  useEffect(() => { load(); }, [params.requestId]);

  async function load() {
    try {
      const currentRequest = await apiRequest<ServiceRequest>(`/marketplace/requests/${params.requestId}`);
      setRequest(currentRequest);
      if (currentRequest.clientId === user?.id) {
        const [currentProposals, orders, conversations] = await Promise.all([
          apiRequest<Proposal[]>(`/marketplace/requests/${params.requestId}/proposals`),
          apiRequest<Order[]>('/marketplace/orders/me'),
          apiRequest<Conversation[]>('/conversations')
        ]);
        setProposals(currentProposals);
        const acceptedOrder = orders.find(order => order.requestId === currentRequest.id);
        setConversation(acceptedOrder
          ? conversations.find(currentConversation => currentConversation.orderId === acceptedOrder.id) || null
          : null);
      }
    } catch (currentError) {
      setError(currentError instanceof Error ? currentError.message : 'Não foi possível carregar a solicitação.');
    }
  }

  function accept(proposalId: string) {
    Alert.alert('Aceitar proposta?', 'Essa ação cria o pedido e libera uma conversa exclusiva para este serviço.', [
      { text: 'Voltar', style: 'cancel' },
      { text: 'Aceitar', onPress: async () => {
        try {
          await apiRequest(`/marketplace/requests/${params.requestId}/proposals/${proposalId}/accept`, { method: 'POST' });
          Alert.alert('Proposta aceita', 'O pedido e sua conversa foram criados.', [{ text: 'Ver pedidos', onPress: () => navigation.navigate('App', { screen: 'Requests' }) }]);
        } catch (currentError) {
          Alert.alert('Não foi possível aceitar', currentError instanceof Error ? currentError.message : 'Tente novamente.');
        }
      } }
    ]);
  }

  function openConversation() {
    if (!conversation) return;
    navigation.navigate('Chat', {
      conversationId: conversation.id,
      otherUserId: conversation.otherUser.id,
      otherUserName: conversation.otherUser.name,
      serviceName: conversation.service.name,
      isWritable: conversation.isWritable
    });
  }

  if (!request) return <Screen><StateView loading={!error} message={error || 'Carregando solicitação...'} /></Screen>;
  const isOwner = request.clientId === user?.id;
  const sortedProposals = sortProposals(proposals, proposalSort);

  const serviceName = request.service?.name || 'serviço';
  const accepted = ['accepted', 'scheduled', 'in_progress', 'completed'].includes(request.status);
  const closed = ['expired', 'cancelled'].includes(request.status);
  const openProposals = proposals.filter(proposal => proposal.status === 'sent').length;
  let headline = serviceName;
  if (isOwner) {
    if (accepted) headline = 'Proposta aceita';
    else if (closed) headline = resolveStatusLabel(request.status);
    else if (openProposals) headline = openProposals === 1 ? '1 proposta para revisar' : `${openProposals} propostas para revisar`;
    else headline = 'Aguardando propostas';
  }
  const step = request.status === 'completed' ? 3 : request.status === 'scheduled' || request.status === 'in_progress' ? 2 : accepted ? 2 : request.proposalCount > 0 ? 1 : 0;
  const details = [
    // Rua e número são do cliente. O profissional só recebe o endereço completo no atendimento, depois do aceite.
    { key: 'place', label: 'Local', value: [isOwner && request.address, `${request.city}/${request.state}`].filter(Boolean).join(', ') },
    { key: 'when', label: 'Quando', value: request.preferredAt ? new Date(request.preferredAt).toLocaleString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : resolveEnumLabel(request.urgency || 'flexible') },
    { key: 'count', label: 'Propostas', value: `${request.proposalCount} de ${request.maximumProposals}` },
  ];

  return <Screen>
    <View style={styles.intro}>
      {headline !== serviceName && <Text style={styles.kicker}>Pedido de {serviceName.toLowerCase()}</Text>}
      <Text accessibilityRole="header" style={styles.headline}>{headline}</Text>
    </View>
    <View accessibilityLabel={`Etapa ${step + 1} de 4: ${trail[step]}`} style={styles.trail}>
      {trail.map((label, index) => <View key={label} style={styles.trailStep}>
        <View style={[styles.trailBar, index <= step && styles.trailBarDone]} />
        <Text style={[styles.trailLabel, index === step && styles.trailLabelCurrent]}>{label}</Text>
      </View>)}
    </View>
    <View style={styles.details}>
      {details.map((detail, index) => <View key={detail.key} style={[styles.detailRow, index > 0 && styles.detailDivider]}><Text style={styles.detailLabel}>{detail.label}</Text><Text style={styles.detailValue}>{detail.value}</Text></View>)}
      {Boolean(request.description) && <Text style={styles.description}>{request.description}</Text>}
    </View>
    {Boolean(request.attachments?.length) && <View style={styles.attachmentsSection}><Text style={styles.heading}>Fotos do pedido</Text><View style={styles.attachments}>{request.attachments?.map(attachment => <PrivateMediaImage key={attachment.mediaId} mediaId={attachment.mediaId} accessibilityLabel={`Anexo ${attachment.fileName}`} compact />)}</View></View>}
    {conversation && <AppButton label={conversation.isWritable ? 'Abrir conversa' : 'Ver histórico da conversa'} onPress={openConversation} />}
    {!isOwner && !request.hasSubmittedProposal && <AppButton label="Enviar meu orçamento" onPress={() => navigation.navigate('ProposalForm', { requestId: request.id, serviceName: request.service?.name || 'Serviço' })} />}
    {isOwner && <>
      {proposals.length > 0 && <View style={styles.proposalsHeader}>
        <Text style={styles.heading}>Propostas</Text>
        {proposals.length > 1 && <Text accessibilityRole="button" onPress={() => setComparing(current => !current)} style={styles.toggle}>{comparing ? 'Ver em lista' : 'Comparar lado a lado'}</Text>}
      </View>}
      {comparing && proposals.length > 1 && <ProposalComparison proposals={sortedProposals} canAccept={request.status !== 'accepted'} onAccept={accept} />}
      {proposals.length > 1 && <ChoiceChips compact value={proposalSort} onChange={setProposalSort} options={[
        { value: ProposalSort.LowestPrice, label: 'Menor preço' },
        { value: ProposalSort.BestRated, label: 'Melhor avaliação' },
        { value: ProposalSort.FastestResponse, label: 'Resposta mais rápida' }
      ]} />}
      {!proposals.length && (closed
        ? <StateView art="correio" title="Pedido encerrado sem propostas" message="O prazo acabou antes de alguém responder. Faça um novo pedido para receber orçamentos." actionLabel="Fazer novo pedido" onAction={() => navigation.navigate('Services')} />
        : <StateView art="correio" title="Nenhuma proposta ainda" message="Os profissionais da região podem responder ao seu pedido. Você recebe um aviso quando chegar uma proposta." />)}
      {!comparing && sortedProposals.map(proposal => {
        const professional = proposal.professional;
        const rating = professional?.metrics?.averageRating;
        const completed = professional?.metrics?.completedServices || 0;
        const verified = professional ? resolveProfessionalVerification(professional).identity : false;
        const travelFee = Number(proposal.travelFee);
        const facts = [formatServiceDuration(proposal.estimatedDurationMinutes), proposal.materialsIncluded ? 'Material incluso' : 'Sem material', travelFee > 0 ? `Deslocamento ${formatCurrency(travelFee)}` : 'Sem deslocamento'];
        return <View key={proposal.id} style={styles.proposal}>
          <View style={styles.professional}>
            <UserAvatar name={professional?.name || 'Profissional'} mediaId={professional?.profilePhotoMediaId} size={44} />
            <View style={styles.grow}>
              <View style={styles.nameLine}><Text style={styles.name} numberOfLines={1}>{professional?.name || 'Profissional'}</Text>{verified && <VerifiedSeal size={15} />}</View>
              <Text style={styles.meta}>{rating ? `Nota ${rating.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} em ${completed} ${completed === 1 ? 'serviço' : 'serviços'}` : 'Ainda sem avaliações'}</Text>
            </View>
          </View>
          <View style={styles.priceBlock}>
            <Text style={styles.price}>{formatCurrency(calculateProposalTotal(proposal))}</Text>
            <Text style={styles.validity}>{resolveProposalStatusLabel(proposal.status)}, {resolveProposalValidity(proposal.validUntil, proposal.status).toLowerCase()}</Text>
          </View>
          <View style={styles.facts}>{facts.map(fact => <Text key={fact} style={styles.fact}>{fact}</Text>)}</View>
          {Boolean(proposal.message) && <Text style={styles.message}>{proposal.message}</Text>}
          <Text style={styles.payment}>Pagamento: {formatOrderPaymentMethods(proposal.paymentMethods)}</Text>
          <View style={styles.actions}>
            {professional?.id && <View style={styles.grow}><AppButton label="Ver perfil" variant="secondary" onPress={() => navigation.navigate('Professional', { professionalId: professional.id })} /></View>}
            {proposal.status === 'sent' && request.status !== 'accepted' && <View style={styles.grow}><AppButton label="Aceitar proposta" onPress={() => accept(proposal.id)} /></View>}
          </View>
        </View>;
      })}
    </>}
  </Screen>;
}

const trail = ['Pedido', 'Propostas', 'Agendado', 'Concluído'];

const styles = StyleSheet.create({
  intro: { gap: 6 },
  kicker: { color: colors.textMuted, fontSize: 14 },
  headline: { color: colors.text, fontSize: 30, lineHeight: 36, fontWeight: '500', letterSpacing: -0.6 },
  trail: { flexDirection: 'row', gap: 6 },
  trailStep: { flex: 1, gap: 8 },
  trailBar: { height: 4, borderRadius: 2, backgroundColor: colors.border },
  trailBarDone: { backgroundColor: colors.primary },
  trailLabel: { color: colors.textMuted, fontSize: 12 },
  trailLabelCurrent: { color: colors.text, fontWeight: '500' },
  details: { padding: 18, borderRadius: 22, backgroundColor: colors.surface, boxShadow: shadows.card },
  detailRow: { flexDirection: 'row', gap: 16, paddingVertical: 10 },
  detailDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  detailLabel: { width: 84, color: colors.textMuted, fontSize: 14 },
  detailValue: { flex: 1, color: colors.text, fontSize: 14, lineHeight: 20 },
  description: { marginTop: 8, color: colors.textMuted, fontSize: 14, lineHeight: 21 },
  heading: { color: colors.text, fontSize: 18, fontWeight: '500' },
  attachmentsSection: { gap: 10 },
  attachments: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  proposalsHeader: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, marginTop: 8 },
  toggle: { color: colors.textMuted, fontSize: 14, fontWeight: '500' },
  proposal: { gap: 16, padding: 20, borderRadius: 24, backgroundColor: colors.surface, boxShadow: shadows.lift },
  professional: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  grow: { flex: 1, gap: 2 },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { flexShrink: 1, color: colors.text, fontSize: 16, fontWeight: '500' },
  meta: { color: colors.textMuted, fontSize: 13 },
  priceBlock: { gap: 2 },
  price: { color: colors.text, fontSize: 40, lineHeight: 46, fontWeight: '500', letterSpacing: -1, fontVariant: ['tabular-nums'] },
  validity: { color: colors.textMuted, fontSize: 13 },
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  fact: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, overflow: 'hidden', backgroundColor: colors.primarySoft, color: colors.text, fontSize: 13 },
  message: { color: colors.text, fontSize: 15, lineHeight: 22 },
  payment: { color: colors.textMuted, fontSize: 13 },
  actions: { flexDirection: 'row', gap: 10 },
});
