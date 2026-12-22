import Svg, { Path } from 'react-native-svg';

import { colors } from '../../theme/colors';

/** The HomeEasy house-check, drawn small. Shown only next to verified people and finished steps. */
export function VerifiedSeal({ size = 16, color = colors.brand }: { size?: number; color?: string }) {
  return <Svg width={size} height={size} viewBox="64 64 384 384" accessibilityLabel="Verificado">
    <Path d="M122 384 V236 L256 116 L390 236 V350 Q390 392 348 392 H282" fill="none" stroke={color} strokeWidth={58} strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M200 282 L240 322 L312 250" fill="none" stroke={color} strokeWidth={54} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>;
}
