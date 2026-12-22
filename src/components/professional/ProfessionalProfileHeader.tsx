import { Image, StyleSheet, View } from 'react-native';

import { AppText as Text } from '../ui/AppText';
import { colors } from '../../theme/colors';
import { Professional } from '../../types/api';
import { resolvePublicMediaUrl } from '../../utils/media-url';
import { resolveProfessionalVerification } from '../../utils/professionalVerification';
import { UserAvatar } from '../ui/UserAvatar';
import { VerifiedSeal } from '../ui/VerifiedSeal';

const decimal = (value: number) => value.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function formatResponse(minutes: number) {
  if (minutes < 60) return { value: String(Math.max(1, Math.round(minutes))), unit: 'min' };
  const hours = minutes / 60;
  return { value: hours < 10 ? decimal(hours).replace(',0', '') : String(Math.round(hours)), unit: 'h' };
}

/**
 * Ficha do profissional: quem é, se é verificado e os três números que decidem a contratação
 * (nota, serviços concluídos e tempo de resposta). Cada número só aparece se existir de verdade.
 */
export function ProfessionalProfileHeader({ professional, specialty, location }: { professional: Professional; specialty: string; location: string }) {
  const hasCover = Boolean(professional.coverPhotoMediaId);
  const verified = resolveProfessionalVerification(professional).identity;
  const metrics = professional.metrics;
  const stats: Array<{ key: string; value: string; unit?: string; label: string }> = [];
  if (metrics?.averageRating) stats.push({ key: 'rating', value: decimal(metrics.averageRating), label: `nota em ${metrics.verifiedReviewCount || 0} ${(metrics.verifiedReviewCount || 0) === 1 ? 'avaliação' : 'avaliações'}` });
  if (metrics?.completedServices) stats.push({ key: 'jobs', value: String(metrics.completedServices), label: metrics.completedServices === 1 ? 'serviço concluído' : 'serviços concluídos' });
  if (typeof metrics?.averageResponseMinutes === 'number') { const response = formatResponse(metrics.averageResponseMinutes); stats.push({ key: 'response', value: response.value, unit: response.unit, label: 'tempo de resposta' }); }

  return <View style={styles.container}>
    <View style={styles.cover}>
      {hasCover && <Image source={{ uri: resolvePublicMediaUrl(professional.coverPhotoMediaId!) }} style={StyleSheet.absoluteFill} accessibilityLabel="Capa do perfil profissional" />}
    </View>
    <View style={styles.identity}>
      <View style={styles.avatar}><UserAvatar key={professional.id} name={professional.name} mediaId={professional.profilePhotoMediaId} size={84} /></View>
      <View style={styles.nameLine}><Text accessibilityRole="header" style={styles.name}>{professional.name}</Text>{verified && <VerifiedSeal size={20} />}</View>
      <Text style={styles.specialty}>{specialty}</Text>
      <Text style={styles.location}>{verified ? `${location}, identidade verificada` : location}</Text>
    </View>
    {stats.length > 0 ? <View style={styles.stats}>
      {stats.map((stat, index) => <View key={stat.key} style={[styles.stat, index > 0 && styles.statDivider]}>
        <Text style={styles.statValue}>{stat.value}{stat.unit && <Text style={styles.statUnit}> {stat.unit}</Text>}</Text>
        <Text style={styles.statLabel}>{stat.label}</Text>
      </View>)}
    </View> : <Text style={styles.newProfessional}>Novo no HomeEasy, ainda sem serviços avaliados</Text>}
  </View>;
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.surface, paddingBottom: 24 },
  cover: { height: 148, overflow: 'hidden', backgroundColor: colors.coverAccent },
  identity: { paddingHorizontal: 20, paddingTop: 52, gap: 6 },
  avatar: { position: 'absolute', left: 16, top: -46, padding: 4, borderRadius: 50, backgroundColor: colors.surface },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { flexShrink: 1, color: colors.text, fontSize: 28, lineHeight: 34, fontWeight: '500', letterSpacing: -0.5 },
  specialty: { color: colors.text, fontSize: 15, lineHeight: 21 },
  location: { color: colors.textMuted, fontSize: 13, lineHeight: 18 },
  stats: { flexDirection: 'row', marginTop: 22, marginHorizontal: 20, paddingVertical: 16, borderRadius: 20, backgroundColor: colors.background, boxShadow: 'inset 0 0 0 1px rgba(16, 45, 45, 0.04)' },
  stat: { flex: 1, gap: 4, paddingHorizontal: 14 },
  statDivider: { borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: 'rgba(15, 21, 20, 0.14)' },
  statValue: { color: colors.text, fontSize: 28, lineHeight: 32, fontWeight: '500', letterSpacing: -0.6, fontVariant: ['tabular-nums'] },
  statUnit: { color: colors.textMuted, fontSize: 15, fontWeight: '500' },
  statLabel: { color: colors.textMuted, fontSize: 12, lineHeight: 16 },
  newProfessional: { marginTop: 18, marginHorizontal: 20, color: colors.textMuted, fontSize: 14 },
});
