import { StyleSheet, View } from 'react-native';

import { AppText as Text } from '../ui/AppText';
import { colors } from '../../theme/colors';

interface OpportunityMatchProps {
  score?: number;
  reasons?: string[];
}

export function OpportunityMatch({ score, reasons = [] }: OpportunityMatchProps) {
  if (score === undefined) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.score}>{score}% compatível</Text>
      {reasons.length > 0 && <Text style={styles.reasons}>{reasons.map((reason, index) => index ? reason.charAt(0).toLowerCase() + reason.slice(1) : reason).join(', ')}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 3 },
  score: { color: colors.success, fontSize: 13, fontWeight: '500' },
  reasons: { color: colors.textMuted, fontSize: 13, lineHeight: 18 }
});
