import { useCallback, useEffect, useMemo, useRef } from 'react';
import { AccessibilityInfo, Animated } from 'react-native';

/**
 * Molas do vidro líquido de bilalgursen/liquid-glass (MIT, controls/glass/physics.ts),
 * convertidas de ω (velocidade) e ζ (amortecimento) para o Animated, com massa 1:
 * stiffness = ω², damping = 2ζω.
 */
const spring = (omega: number, zeta: number) => ({ stiffness: omega * omega, damping: 2 * zeta * omega, mass: 1 });

export const liquidSprings = {
  /** Toque: rápida, com pouco quique. */
  press: spring(16, 0.6),
  /** Largura e altura com molas diferentes: passam do ponto fora de fase e o vidro balança como uma gota. */
  swellX: spring(17, 0.42),
  swellY: spring(12, 0.34),
} as const;

/** Acompanha a preferência de reduzir movimento do sistema sem causar nova renderização. */
export function useReduceMotionRef() {
  const reduceMotion = useRef(false);
  useEffect(() => {
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', value => { reduceMotion.current = value; });
    void AccessibilityInfo.isReduceMotionEnabled().then(value => { reduceMotion.current = value; }).catch(() => undefined);
    return () => subscription.remove();
  }, []);
  return reduceMotion;
}

/**
 * Inchaço do vidro no toque: ao pressionar ele alarga e achata; ao soltar volta quicando,
 * com largura e altura fora de fase. Ligue `onPressIn`/`onPressOut` no Pressable de dentro
 * e passe `style` para o GlassSurface. Superfícies largas pedem `widen` menor.
 */
export function useGlassSwell({ widen = 0.05, flatten = 0.07 }: { widen?: number; flatten?: number } = {}) {
  const scaleX = useRef(new Animated.Value(1)).current;
  const scaleY = useRef(new Animated.Value(1)).current;
  const reduceMotion = useReduceMotionRef();

  const onPressIn = useCallback(() => {
    if (reduceMotion.current) return;
    Animated.parallel([
      Animated.spring(scaleX, { toValue: 1 + widen, ...liquidSprings.press, useNativeDriver: true }),
      Animated.spring(scaleY, { toValue: 1 - flatten, ...liquidSprings.press, useNativeDriver: true }),
    ]).start();
  }, [reduceMotion, scaleX, scaleY, widen, flatten]);

  const onPressOut = useCallback(() => {
    if (reduceMotion.current) {
      scaleX.setValue(1);
      scaleY.setValue(1);
      return;
    }
    Animated.parallel([
      Animated.spring(scaleX, { toValue: 1, ...liquidSprings.swellX, useNativeDriver: true }),
      Animated.spring(scaleY, { toValue: 1, ...liquidSprings.swellY, useNativeDriver: true }),
    ]).start();
  }, [reduceMotion, scaleX, scaleY]);

  const style = useMemo(() => ({ transform: [{ scaleX }, { scaleY }] }), [scaleX, scaleY]);
  return { style, onPressIn, onPressOut };
}
