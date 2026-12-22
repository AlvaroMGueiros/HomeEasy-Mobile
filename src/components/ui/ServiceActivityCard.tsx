import { AppIcon } from './AppIcon';
import { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText as Text } from './AppText';
import { colors } from '../../theme/colors';
import { shadows } from '../../theme/shadows';
import { ServiceIcon } from './ServiceIcon';
import { StatusBadge } from './StatusBadge';

interface ServiceActivityCardProps {
  title: string;
  status: string;
  /** null esconde a etiqueta, para listas em que todos os itens teriam a mesma. */
  statusLabel?: string | null;
  description?: string;
  location?: string;
  summary: string;
  summaryLabel?: string;
  appointment?: string;
  actionLabel: string;
  children?: ReactNode;
  onPress(): void;
}

export function ServiceActivityCard({ title, status, statusLabel, description, location, summary, summaryLabel, appointment, actionLabel, children, onPress }: ServiceActivityCardProps) {
  return <Pressable accessibilityRole="button" accessibilityLabel={`${title}. ${actionLabel}`} onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
    <View style={styles.header}><ServiceIcon serviceName={title} size={52} /><View style={styles.heading}><Text style={styles.title}>{title}</Text>{statusLabel !== null && <StatusBadge status={status} label={statusLabel} emphasized={Boolean(summaryLabel)} />}</View></View>
    {Boolean(description) && <Text style={styles.description} numberOfLines={2}>{description}</Text>}
    {(Boolean(location) || Boolean(appointment)) && <View style={[styles.details, Boolean(appointment) && styles.orderDetails]}>
      {Boolean(location) && <View style={styles.location}><AppIcon name="map-pin" size={17} color={colors.textMuted} /><Text style={styles.meta}>{location}</Text></View>}
      {Boolean(appointment) && <View style={styles.location}><AppIcon name="calendar" size={17} color={colors.textMuted} /><Text style={styles.meta}>{appointment}</Text></View>}
    </View>}
    {children}
    <View style={styles.footer}><View>{Boolean(summaryLabel) && <Text style={styles.meta}>{summaryLabel}</Text>}<Text style={[styles.summary, Boolean(summaryLabel) && styles.amount]}>{summary}</Text></View><View style={styles.action}><Text style={styles.actionLabel}>{actionLabel}</Text><AppIcon name="chevron-right" size={18} color={colors.primary} /></View></View>
  </Pressable>;
}

const styles = StyleSheet.create({
  card: { gap: 12, padding: 16, borderRadius: 20, backgroundColor: colors.surface, boxShadow: shadows.card },
  pressed: { opacity: 0.75 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heading: { flex: 1, gap: 6 },
  title: { color: colors.text, fontSize: 17, lineHeight: 23, fontWeight: '800' },
  description: { color: colors.textMuted, fontSize: 13, lineHeight: 20 },
  details: { gap: 8 },
  orderDetails: { paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  location: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  meta: { color: colors.textMuted, fontSize: 13, lineHeight: 19, flexShrink: 1 },
  footer: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  summary: { color: colors.text, fontSize: 13, fontWeight: '700' },
  amount: { fontSize: 20, lineHeight: 27, fontWeight: '800' },
  action: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 24 },
  actionLabel: { color: colors.primary, fontSize: 13, fontWeight: '800' }
});
