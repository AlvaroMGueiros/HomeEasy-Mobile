import { BlurView } from 'expo-blur';
import type { ComponentProps, PropsWithChildren, RefObject } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

interface GlassSurfaceProps {
  /** Aceita estilos animados, como o `style` de useGlassSwell. */
  style?: ComponentProps<typeof Animated.View>['style'];
  radius?: number;
  /** No Android o desfoque precisa de um BlurTargetView com o conteúdo de trás. Sem ele, vira vidro translúcido. */
  blurTarget?: RefObject<View | null>;
  /** dark: cápsula de tinta quase opaca, usada na barra de abas. */
  tone?: 'light' | 'dark';
}

/**
 * Superfície "liquid glass": desfoque, véu branco translúcido, borda clara e o reflexo do aro
 * (claro no topo, sombra leve embaixo), no desenho do bilalgursen/liquid-glass.
 */
export function GlassSurface({ children, style, radius = 24, blurTarget, tone = 'light' }: PropsWithChildren<GlassSurfaceProps>) {
  const canBlur = Platform.OS === 'ios' || Boolean(blurTarget);
  const dark = tone === 'dark';
  return <Animated.View style={[styles.frame, { borderRadius: radius }, style]}>
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.clip, { borderRadius: radius }]}>
      {canBlur && <BlurView style={StyleSheet.absoluteFill} tint={dark ? 'dark' : 'light'} intensity={50} blurTarget={blurTarget} blurMethod="dimezisBlurViewSdk31Plus" />}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: dark ? (canBlur ? 'rgba(15, 21, 20, 0.82)' : 'rgba(15, 21, 20, 0.94)') : (canBlur ? 'rgba(255, 255, 255, 0.5)' : 'rgba(255, 255, 255, 0.95)') }]} />
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        <Defs>
          <LinearGradient id="glassSheen" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={dark ? 0.08 : 0.55} />
            <Stop offset="0.42" stopColor="#FFFFFF" stopOpacity={0} />
            <Stop offset="1" stopColor="#0F1514" stopOpacity={0.05} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#glassSheen)" />
      </Svg>
      <View style={[StyleSheet.absoluteFill, dark ? styles.rimDark : styles.rim, { borderRadius: radius }]} />
    </View>
    {children}
  </Animated.View>;
}

const styles = StyleSheet.create({
  frame: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(15, 21, 20, 0.10)',
    shadowColor: '#0F1514',
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
  },
  clip: { overflow: 'hidden' },
  // O aro pega mais luz em cima e à esquerda, como o vidro do kit.
  rim: {
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.95)',
    borderLeftColor: 'rgba(255, 255, 255, 0.8)',
    borderRightColor: 'rgba(255, 255, 255, 0.6)',
    borderBottomColor: 'rgba(255, 255, 255, 0.45)',
  },
  rimDark: { borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.08)', borderTopColor: 'rgba(255, 255, 255, 0.16)' },
});
