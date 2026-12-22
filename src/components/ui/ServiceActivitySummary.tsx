import { StyleSheet, View } from 'react-native';

import { AppText as Text } from './AppText';
import { colors } from '../../theme/colors';
import { shadows } from '../../theme/shadows';

export function ServiceActivitySummary({ attentionCount, completedCount }: { attentionCount: number; completedCount: number }) {
  return <View style={styles.card}>
    <View style={styles.item}><Text style={styles.count}>{attentionCount}</Text><Text style={styles.title}>em aberto</Text></View>
    <View style={styles.divider} />
    <View style={styles.item}><Text style={styles.count}>{completedCount}</Text><Text style={styles.title}>{completedCount === 1 ? 'concluído' : 'concluídos'}</Text></View>
  </View>;
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 20, backgroundColor: colors.surface, boxShadow: shadows.card },
  item: { flex: 1, flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  divider: { width: 1, alignSelf: 'stretch', marginRight: 16, backgroundColor: colors.line },
  count: { color: colors.text, fontSize: 26, lineHeight: 32, fontWeight: '500', letterSpacing: -0.5, fontVariant: ['tabular-nums'] },
  title: { color: colors.textMuted, fontSize: 14 },
});
