import { AppIcon } from '../ui/AppIcon';
import { StyleSheet, View } from 'react-native';

import { AppText as Text } from '../ui/AppText';
import { colors } from '../../theme/colors';
import { shadows } from '../../theme/shadows';
import { ProfessionalReview } from '../../types/api';
import { formatDate } from '../../utils/date';
import { UserAvatar } from '../ui/UserAvatar';

export function ProfessionalReviewCard({ review, compact = false }: { review: ProfessionalReview; compact?: boolean }) {
  return <View style={[styles.card, compact && { padding: 12, gap: 8 }]}>
    <View style={styles.header}>
      <UserAvatar name={review.clientName} size={compact ? 28 : 38} />
      <View style={styles.content}><Text style={styles.name}>{review.clientName}</Text><View style={styles.meta}><AppIcon name="star" size={12} color={colors.warning} /><Text style={styles.rating}>{review.rating.toLocaleString('pt-BR', { minimumFractionDigits: 1 })}</Text><Text style={styles.date}>{formatDate(review.createdAt)}</Text></View></View>
      <AppIcon name="check-circle" size={15} color={colors.success} accessibilityLabel="Avaliação de serviço concluído" />
    </View>
    <Text style={styles.comment} numberOfLines={compact ? 3 : undefined}>{review.comment}</Text>
    {Boolean(review.professionalResponse) && <View style={styles.response}><Text style={styles.responseLabel}>Resposta do profissional</Text><Text style={styles.responseText}>{review.professionalResponse}</Text></View>}
  </View>;
}

const styles = StyleSheet.create({ card: { gap: 12, padding: 16, borderRadius: 16, backgroundColor: colors.surface, boxShadow: shadows.card }, header: { flexDirection: 'row', alignItems: 'center', gap: 10 }, content: { flex: 1, gap: 4 }, name: { color: colors.text, fontSize: 14, fontWeight: '800' }, meta: { flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' }, rating: { color: colors.warning, fontSize: 12, fontWeight: '800' }, date: { color: colors.textMuted, fontSize: 11 }, comment: { color: colors.text, fontSize: 14, lineHeight: 21 }, response: { gap: 5, padding: 12, borderRadius: 12, backgroundColor: colors.background }, responseLabel: { color: colors.primary, fontSize: 12, fontWeight: '800' }, responseText: { color: colors.textMuted, fontSize: 13, lineHeight: 19 } });
