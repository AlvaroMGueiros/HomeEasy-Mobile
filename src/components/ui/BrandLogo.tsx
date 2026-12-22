import { Image, StyleSheet, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

interface BrandLogoProps {
  light?: boolean;
  horizontal?: boolean;
  /** Só a casa, sem o nome. */
  symbolOnly?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function BrandLogo({ light = false, horizontal = false, symbolOnly = false, style }: BrandLogoProps) {
  return <View style={[styles.container, horizontal && styles.horizontal, style]} accessible accessibilityLabel="HomeEasy" accessibilityRole="image">
    <Image source={light ? require('../../../assets/brand/symbolMatte.png') : require('../../../assets/brand/symbol.png')} style={[styles.symbol, horizontal && styles.horizontalSymbol, symbolOnly && styles.symbolAlone]} resizeMode="contain" />
    {!symbolOnly && <Image source={light ? require('../../../assets/brand/wordmarkLight.png') : require('../../../assets/brand/wordmark.png')} style={[styles.wordmark, horizontal && styles.horizontalWordmark]} resizeMode="contain" />}
  </View>;
}

const styles = StyleSheet.create({
  container: { width: 170, height: 142, alignItems: 'center', justifyContent: 'center' },
  horizontal: { flexDirection: 'row', width: 132, height: 36 },
  symbol: { width: '85%', height: '75%' },
  symbolAlone: { width: '100%', height: '100%' },
  wordmark: { width: '100%', height: '25%' },
  horizontalSymbol: { width: '26%', height: '100%' },
  horizontalWordmark: { width: '74%', height: '100%' }
});
