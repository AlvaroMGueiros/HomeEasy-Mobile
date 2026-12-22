import { NavigationProp, useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Pressable } from '../components/ui/Pressable';

import { AppText as Text } from '../components/ui/AppText';
import { apiRequest } from '../api/api-client';
import { ChoiceChips, ChoiceOption } from '../components/ui/ChoiceChips';
import { Screen } from '../components/ui/Screen';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StateView } from '../components/ui/StateView';
import { UserAvatar } from '../components/ui/UserAvatar';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { shadows } from '../theme/shadows';
import { Conversation } from '../types/api';
import { groupConversationsByAvailability, resolveConversationMeta } from '../utils/conversations';

type ConversationsSection = 'active' | 'closed';
const sectionOptions: ChoiceOption<ConversationsSection>[] = [
  { value: 'active', label: 'Em andamento', icon: 'message-circle' },
  { value: 'closed', label: 'Encerradas', icon: 'archive' }
];

export function ConversationsScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [section, setSection] = useState<ConversationsSection>('active');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useFocusEffect(useCallback(() => {
    setLoading(true);
    setError('');
    apiRequest<Conversation[]>('/conversations')
      .then(setConversations)
      .catch(currentError => setError(currentError.message))
      .finally(() => setLoading(false));
  }, []));

  const { activeConversations, closedConversations } = useMemo(() => groupConversationsByAvailability(conversations), [conversations]);
  const visibleConversations = section === 'active' ? activeConversations : closedConversations;

  return <Screen>
    <SectionHeader title="Mensagens" />
    <ChoiceChips value={section} onChange={setSection} options={sectionOptions} segmented />
    {loading && <StateView loading message="Carregando conversas..." />}
    {Boolean(error) && <StateView icon="alert-circle" title="Mensagens indisponíveis" message={error} />}
    {!loading && !error && <>
    {!visibleConversations.length && <StateView art="balao" title={section === 'active' ? 'Nenhuma conversa em andamento' : 'Nenhuma conversa encerrada'} message={section === 'active' ? 'Cada conversa fica ligada a um atendimento. Ela aparece aqui quando um serviço é combinado.' : 'Conversas de atendimentos finalizados ficam guardadas aqui.'} />}
    {visibleConversations.length > 0 && <View style={styles.list}>{visibleConversations.map((conversation, index) => <Pressable
      key={conversation.id}
      accessibilityRole="button"
      accessibilityLabel={`Abrir conversa de ${conversation.service.name} com ${conversation.otherUser.name}`}
      feedback="opacity"
      style={[styles.row, index > 0 && styles.separated]}
      onPress={() => navigation.navigate('Chat', {
        conversationId: conversation.id,
        otherUserId: conversation.otherUser.id,
        otherUserName: conversation.otherUser.name,
        serviceName: conversation.service.name,
        isWritable: conversation.isWritable
      })}
    >
      <UserAvatar name={conversation.otherUser.name} mediaId={conversation.otherUser.profilePhotoMediaId} size={48} />
      <View style={styles.grow}>
        <Text style={styles.name} numberOfLines={1}>{conversation.otherUser.name}</Text>
        <Text style={styles.meta} numberOfLines={1}>{conversation.service.name}</Text>
      </View>
      <View style={styles.side}>
        <Text style={styles.time}>{resolveConversationMeta(conversation)}</Text>
        {conversation.unreadCount > 0 && <Text style={styles.badge}>{conversation.unreadCount}</Text>}
      </View>
    </Pressable>)}</View>}
    </>}
  </Screen>;
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, borderRadius: 20, backgroundColor: colors.surface, boxShadow: shadows.card },
  row: { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 },
  separated: { borderTopWidth: 1, borderTopColor: colors.line },
  grow: { flex: 1, gap: 2 },
  name: { color: colors.text, fontSize: 16, fontWeight: '500' },
  meta: { color: colors.textMuted, fontSize: 14 },
  side: { alignItems: 'flex-end', gap: 6 },
  time: { color: colors.textMuted, fontSize: 13 },
  badge: { minWidth: 22, height: 22, lineHeight: 22, paddingHorizontal: 6, borderRadius: 11, overflow: 'hidden', color: colors.white, fontSize: 12, fontWeight: '600', textAlign: 'center', backgroundColor: colors.primary },
});
