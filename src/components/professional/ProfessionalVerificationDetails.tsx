import { StyleSheet, View } from 'react-native';

import { colors } from '../../theme/colors';
import { Professional } from '../../types/api';
import { resolveProfessionalVerification } from '../../utils/professionalVerification';
import { AppIcon } from '../ui/AppIcon';
import { AppText } from '../ui/AppText';

/** Lista só o que a equipe conferiu. Quando nada foi conferido, isso é dito em uma frase, sem uma fileira de negativas. */
export function ProfessionalVerificationDetails({ professional }: { professional: Professional }) {
  const checks = resolveProfessionalVerification(professional);
  const verified = [
    checks.identity && 'Identidade verificada',
    checks.address && 'Endereço verificado',
    checks.certificate && 'Certificado profissional verificado',
  ].filter((label): label is string => Boolean(label));

  return <View style={styles.card}>
    <AppText style={styles.heading}>Verificações</AppText>
    {verified.map(label => <View key={label} style={styles.row}>
      <AppIcon name="check-circle" size={18} color={colors.success} />
      <AppText style={styles.label}>{label}</AppText>
    </View>)}
    {!verified.length && <AppText style={styles.empty}>Nenhum documento verificado até agora.</AppText>}
    <AppText style={styles.note}>As avaliações vêm de serviços concluídos no aplicativo.</AppText>
  </View>;
}

const styles = StyleSheet.create({
  card: { padding: 16, gap: 12, borderRadius: 18, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  heading: { color: colors.text, fontWeight: '800', fontSize: 17 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  label: { color: colors.text, flex: 1, fontSize: 14 },
  empty: { color: colors.text, fontSize: 14 },
  note: { color: colors.textMuted, fontSize: 12, lineHeight: 18 },
});
