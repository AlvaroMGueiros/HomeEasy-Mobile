import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { colors } from '../../theme/colors';

/** Título da página. `action` é um botão só de ícone na mesma linha. */
export function SectionHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <View style={styles.container}>
    <View style={styles.row}><Text accessibilityRole="header" style={styles.title}>{title}</Text>{action}</View>
    {Boolean(description) && <Text style={styles.description}>{description}</Text>}
  </View>;
}
const styles = StyleSheet.create({
  container: { gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { flex: 1, color: colors.text, fontSize: 28, lineHeight: 34, fontWeight: '500', letterSpacing: -0.4 },
  description: { color: colors.textMuted, fontSize: 15, lineHeight: 22 },
});
