import { StyleSheet } from 'react-native';

import { colors } from '../../theme/colors';
import { AppIcon, type IconName } from './AppIcon';
import { Pressable, type FeedbackPressableProps } from './Pressable';

/** Botão redondo só com ícone, para a ação ao lado do título. */
export function IconButton({ icon, label, ...props }: Omit<FeedbackPressableProps, 'style' | 'children'> & { icon: IconName; label: string }) {
  return <Pressable {...props} accessibilityLabel={label} style={styles.button}><AppIcon name={icon} size={20} color={colors.text} /></Pressable>;
}
const styles = StyleSheet.create({ button: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border } });
