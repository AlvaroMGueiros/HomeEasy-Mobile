import { AppIcon } from '../ui/AppIcon';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText as Text } from '../ui/AppText';
import { colors } from '../../theme/colors';
import { shadows } from '../../theme/shadows';
import { ProfessionalService } from '../../types/api';
import { formatCurrency } from '../../utils/currency';
import { ServiceIcon } from '../ui/ServiceIcon';
import { AppButton } from '../ui/AppButton';
import { StateView } from '../ui/StateView';

export function ProfessionalServiceList({ services, onSelect, compact = false, canRequest = true }: { services: ProfessionalService[]; onSelect(service: ProfessionalService): void; compact?: boolean; canRequest?: boolean }) {
  if (!services.length) return <StateView art="prancheta" title="Sem serviços ativos" message="Este profissional ainda não disponibilizou serviços para receber solicitações." />;
  return <View style={styles.list}>{services.map(service => {
    const price = Number(service.basePrice);
    const priceLabel = Number.isFinite(price) && price > 0 ? `A partir de ${formatCurrency(price)}` : 'Preço a combinar';
    const heading = <View style={styles.heading}><ServiceIcon serviceName={service.name} size={48} /><View style={styles.content}><Text style={styles.name}>{service.name}</Text><Text style={styles.category}>{compact ? priceLabel : service.category}</Text></View>{compact && <AppIcon name="chevron-right" size={18} color={colors.primary} />}</View>;
    if (compact) return <Pressable key={service.id} accessibilityRole="button" onPress={() => onSelect(service)} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>{heading}</Pressable>;
    return <View key={service.id} style={styles.card}>{heading}<Text style={styles.description}>{service.description || 'Solicite um orçamento e combine os detalhes do atendimento.'}</Text><Text style={styles.price}>{priceLabel}</Text><AppButton label="Pedir orçamento" variant="secondary" disabled={!canRequest} onPress={() => onSelect(service)} /></View>;
  })}</View>;
}

const styles = StyleSheet.create({ list: { gap: 12 }, card: { gap: 12, padding: 16, borderRadius: 18, backgroundColor: colors.surface, boxShadow: shadows.card }, heading: { flexDirection: 'row', alignItems: 'center', gap: 12 }, content: { flex: 1, gap: 4 }, name: { color: colors.text, fontSize: 16, fontWeight: '800' }, category: { color: colors.textMuted, fontSize: 12 }, description: { color: colors.textMuted, fontSize: 13, lineHeight: 20 }, price: { color: colors.primary, fontSize: 15, fontWeight: '800' }, pressed: { backgroundColor: colors.background } });
