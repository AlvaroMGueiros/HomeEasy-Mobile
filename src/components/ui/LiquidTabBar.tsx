import type { BottomTabBarButtonProps, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { floatingTabBar } from '../../navigation/tabBar';
import { colors } from '../../theme/colors';
import { AppText as Text } from './AppText';
import { GlassSurface } from './GlassSurface';
import { liquidSprings, useReduceMotionRef } from './liquidMotion';
import { Pressable } from './Pressable';

const lens = { width: 56, height: 32, top: 8 };

/**
 * Barra de abas no estilo liquid glass: cápsula de vidro flutuante e uma "lente" atrás do ícone que
 * viaja até a aba escolhida. Na partida a lente ganha um impulso que a alarga e achata; largura e altura
 * voltam com molas diferentes (bilalgursen/liquid-glass), então ela chega balançando como uma gota.
 */
export function LiquidTabBar({ state, descriptors, navigation, insets }: BottomTabBarProps) {
  const [width, setWidth] = useState(0);
  const count = state.routes.length;
  const itemWidth = width / count;
  const position = useRef(new Animated.Value(state.index)).current;
  const scaleX = useRef(new Animated.Value(1)).current;
  const scaleY = useRef(new Animated.Value(1)).current;
  const previousIndex = useRef(state.index);
  const reduceMotion = useReduceMotionRef();

  useEffect(() => {
    const distance = Math.abs(state.index - previousIndex.current);
    previousIndex.current = state.index;
    if (reduceMotion.current || distance === 0) { position.setValue(state.index); return; }
    // Quanto mais longe a aba, mais forte o impulso, com teto. Uma aba de distância: pico de ~18% na
    // largura e ~10% a menos na altura.
    const kick = Math.min(4 + distance * 1.2, 6.5);
    const animation = Animated.parallel([
      Animated.spring(position, { toValue: state.index, ...liquidSprings.press, useNativeDriver: true }),
      Animated.spring(scaleX, { toValue: 1, velocity: kick, ...liquidSprings.swellX, useNativeDriver: true }),
      Animated.spring(scaleY, { toValue: 1, velocity: -kick * 0.37, ...liquidSprings.swellY, useNativeDriver: true }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [state.index, position, scaleX, scaleY, reduceMotion]);

  const translateX = count > 1 && itemWidth > 0
    ? position.interpolate({ inputRange: [0, count - 1], outputRange: [0, (count - 1) * itemWidth] })
    : 0;

  const fadeHeight = insets.bottom + floatingTabBar.gap + floatingTabBar.height + 20;
  return <>
    <Svg pointerEvents="none" style={[styles.fade, { height: fadeHeight }]} width="100%" height={fadeHeight}>
      <Defs><LinearGradient id="tabBarFade" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={colors.background} stopOpacity={0} /><Stop offset="0.35" stopColor={colors.background} stopOpacity={1} /></LinearGradient></Defs>
      <Rect width="100%" height="100%" fill="url(#tabBarFade)" />
    </Svg>
    <View pointerEvents="box-none" style={[styles.container, { bottom: insets.bottom + floatingTabBar.gap }]}>
    <GlassSurface radius={floatingTabBar.radius} style={styles.bar}>
      <View accessibilityRole="tablist" style={styles.row} onLayout={event => setWidth(event.nativeEvent.layout.width)}>
        {width > 0 && <Animated.View pointerEvents="none" style={[styles.lens, { left: (itemWidth - lens.width) / 2, transform: [{ translateX }, { scaleX }, { scaleY }] }]} />}
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const focused = state.index === index;
          const label = options.title ?? route.name;
          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
          };
          const onLongPress = () => navigation.emit({ type: 'tabLongPress', target: route.key });

          if (options.tabBarButton) {
            const buttonProps: BottomTabBarButtonProps = { onPress, onLongPress, 'aria-selected': focused, 'aria-label': label, role: 'tab', style: styles.customButton, children: null };
            return <View key={route.key} style={styles.item}>{options.tabBarButton(buttonProps)}</View>;
          }

          return <Pressable key={route.key} accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={label} onPress={onPress} onLongPress={onLongPress} style={styles.item}>
            <View style={styles.icon}>{options.tabBarIcon?.({ focused, color: focused ? colors.white : colors.textMuted, size: 22 })}</View>
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={[styles.label, focused && styles.focusedLabel]}>{label}</Text>
          </Pressable>;
        })}
      </View>
    </GlassSurface>
    </View>
  </>;
}

const styles = StyleSheet.create({
  // O conteúdo some antes de chegar embaixo da barra, para nenhum texto vazar entre ela e a borda.
  fade: { position: 'absolute', right: 0, bottom: 0, left: 0 },
  container: { position: 'absolute', right: 12, left: 12, height: floatingTabBar.height },
  bar: { flex: 1 },
  row: { flex: 1, flexDirection: 'row' },
  lens: {
    position: 'absolute',
    top: lens.top,
    width: lens.width,
    height: lens.height,
    borderRadius: lens.height / 2,
    backgroundColor: colors.primary,
  },
  item: { flex: 1, alignItems: 'center', paddingTop: lens.top, gap: 3 },
  icon: { height: lens.height, alignItems: 'center', justifyContent: 'center' },
  customButton: { flex: 1, alignSelf: 'stretch' },
  label: { color: colors.textMuted, fontSize: 11, lineHeight: 15, fontWeight: '500' },
  focusedLabel: { color: colors.primary },
});
