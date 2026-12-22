import { AppIcon, type IconName } from './AppIcon';
import { ActivityIndicator, Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';

import { AppText as Text } from './AppText';
import { colors } from '../../theme/colors';
import { AppButton } from './AppButton';

const art = {
  balao: require('../../../assets/vazio/balao.webp'),
  coracao: require('../../../assets/vazio/coracao.webp'),
  correio: require('../../../assets/vazio/correio.webp'),
  estrela: require('../../../assets/vazio/estrela.webp'),
  lupa: require('../../../assets/vazio/lupa.webp'),
  prancheta: require('../../../assets/vazio/prancheta.webp'),
  quadro: require('../../../assets/vazio/quadro.webp'),
  selo: require('../../../assets/vazio/selo.webp'),
} satisfies Record<string, ImageSourcePropType>;

export type StateArt = keyof typeof art;

/** Carregando, vazio ou erro. Vazios usam `art`, o mesmo objeto 3D do site; erros usam `icon`. */
export function StateView({ loading, message, title, icon, art: artName, actionLabel = 'Tentar novamente', onAction }: { loading?: boolean; message?: string; title?: string; icon?: IconName; art?: StateArt; actionLabel?: string; onAction?(): void }) {
  return <View style={styles.container} accessibilityLiveRegion="polite">
    {loading && <ActivityIndicator color={colors.primary} />}
    {!loading && artName && <Image source={art[artName]} style={styles.art} resizeMode="cover" fadeDuration={0} accessibilityElementsHidden importantForAccessibility="no" />}
    {!loading && !artName && icon && <View style={styles.icon}><AppIcon name={icon} size={26} color={colors.primary} /></View>}
    {Boolean(title) && <Text style={styles.title}>{title}</Text>}
    {Boolean(message) && <Text style={styles.text}>{message}</Text>}
    {onAction && !loading && <View style={styles.action}><AppButton label={actionLabel} onPress={onAction} variant="secondary" /></View>}
  </View>;
}
const styles = StyleSheet.create({
  container: { paddingVertical: 28, paddingHorizontal: 20, alignItems: 'center', gap: 8 },
  art: { width: 176, height: 132, borderRadius: 20, marginBottom: 12 },
  icon: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primarySoft, marginBottom: 8 },
  title: { color: colors.text, fontSize: 18, lineHeight: 24, fontWeight: '600', textAlign: 'center' },
  text: { color: colors.textMuted, fontSize: 14, lineHeight: 20, textAlign: 'center', maxWidth: 320 },
  action: { marginTop: 12 },
});
