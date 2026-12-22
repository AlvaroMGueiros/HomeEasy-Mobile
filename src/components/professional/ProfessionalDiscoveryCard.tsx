import { StyleSheet, View } from 'react-native';
import { Pressable } from '../ui/Pressable';

import { AppText as Text } from '../ui/AppText';
import { UserAvatar } from '../ui/UserAvatar';
import { VerifiedSeal } from '../ui/VerifiedSeal';
import { colors } from '../../theme/colors';
import { Professional } from '../../types/api';
import { resolveProfessionalVerification } from '../../utils/professionalVerification';

const decimal = (value: number) => value.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** One row of "Perto de você": who, what and how far on the left, the rating as the big number on the right. */
export function ProfessionalDiscoveryCard({ professional, onPress }: { professional: Professional; expanded?: boolean; onPress(): void }) {
  const verified = resolveProfessionalVerification(professional).identity;
  const firstService = professional.services.find(service => service.isActive !== false)?.name || 'Profissional HomeEasy';
  const distance = typeof professional.distanceKm === 'number' ? `, a ${decimal(professional.distanceKm)} km` : professional.city ? `, ${professional.city}` : '';
  const rating = professional.metrics?.averageRating;
  const completed = professional.metrics?.completedServices || 0;
  return <Pressable accessibilityRole="button" accessibilityLabel={`Ver perfil de ${professional.name}`} style={styles.row} onPress={onPress}>
    <UserAvatar name={professional.name} mediaId={professional.profilePhotoMediaId} size={48} />
    <View style={styles.identity}>
      <View style={styles.nameLine}><Text style={styles.name} numberOfLines={1}>{professional.name}</Text>{verified && <VerifiedSeal size={15} />}</View>
      <Text style={styles.meta} numberOfLines={1}>{firstService}{distance}</Text>
    </View>
    <View style={styles.score}>
      {rating ? <Text style={styles.rating}>{decimal(rating)}</Text> : <Text style={styles.newLabel}>Novo</Text>}
      <Text style={styles.jobs}>{completed === 1 ? '1 serviço' : `${completed} serviços`}</Text>
    </View>
  </Pressable>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  identity: { flex: 1, gap: 3 },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { flexShrink: 1, color: colors.text, fontSize: 16, fontWeight: '500' },
  meta: { color: colors.textMuted, fontSize: 14 },
  score: { alignItems: 'flex-end', gap: 1 },
  rating: { color: colors.text, fontSize: 24, lineHeight: 28, fontWeight: '500', fontVariant: ['tabular-nums'], letterSpacing: -0.5 },
  newLabel: { color: colors.textMuted, fontSize: 15, lineHeight: 28, fontWeight: '500' },
  jobs: { color: colors.textMuted, fontSize: 12, fontVariant: ['tabular-nums'] },
});
