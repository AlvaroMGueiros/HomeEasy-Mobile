import { AppIcon } from './AppIcon';
import { StyleSheet, View } from 'react-native';
import { Pressable } from './Pressable';

import { AppTextInput as TextInput } from './AppTextInput';
import { colors } from '../../theme/colors';
import { shadows } from '../../theme/shadows';

export function SearchField({ value, onChangeText, placeholder }: { value: string; onChangeText(value: string): void; placeholder: string }) {
  return <View style={styles.container}><AppIcon name="search" size={20} color={colors.primary} /><TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} accessibilityLabel={placeholder} placeholderTextColor={colors.textMuted} style={styles.input} returnKeyType="search" autoCorrect={false} />{Boolean(value) && <Pressable accessibilityRole="button" accessibilityLabel="Limpar busca" onPress={() => onChangeText('')} hitSlop={10}><AppIcon name="x" size={19} color={colors.textMuted} /></Pressable>}</View>;
}

const styles = StyleSheet.create({ container: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, borderRadius: 27, backgroundColor: colors.surface, boxShadow: shadows.card }, input: { flex: 1, color: colors.text, fontSize: 15, paddingVertical: 12 } });
