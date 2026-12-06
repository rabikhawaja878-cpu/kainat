import React, { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';

type Props = { count: number };
type Spec = { id: number; x: number; y: number; size: number; halo: number; color: string; driftMs: number; twinkleMs: number; delay: number; range: number; sway: number };
const pct = (n: number) => `${n}%` as `${number}%`;

function pickColor(): string {
  const r = Math.random();
  if (r < 0.42) return '#ff5c9d';
  if (r < 0.8) return '#a855f7';
  if (r < 0.9) return '#4ade80';
  return '#ffffff';
}

function makeSpecs(count: number): Spec[] {
  return Array.from({ length: Math.max(0, Math.round(count)) }, (_, i) => {
    const size = 2 + Math.random() * 3;
    return { id: i, x: Math.random() * 100, y: Math.random() * 100, size, halo: size * 4, color: pickColor(), driftMs: 7000 + Math.random() * 8000, twinkleMs: 1400 + Math.random() * 2600, delay: Math.random() * 3000, range: 24 + Math.random() * 48, sway: 8 + Math.random() * 20 };
  });
}

function Particle({ spec }: { spec: Spec }) {
  const drift = useSharedValue(0);
  const twinkle = useSharedValue(0);
  useEffect(() => {
    drift.value = withDelay(spec.delay, withRepeat(withTiming(1, { duration: spec.driftMs, easing: Easing.inOut(Easing.sin) }), -1, true));
    twinkle.value = withDelay(spec.delay, withRepeat(withTiming(1, { duration: spec.twinkleMs, easing: Easing.inOut(Easing.quad) }), -1, true));
    return () => { cancelAnimation(drift); cancelAnimation(twinkle); };
  }, []);
  const style = useAnimatedStyle(() => ({
    opacity: 0.15 + twinkle.value * 0.75,
    transform: [{ translateY: (drift.value - 0.5) * spec.range }, { translateX: (drift.value - 0.5) * spec.sway }],
  }));
  const dotOffset = (spec.halo - spec.size) / 2;
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: pct(spec.x), top: pct(spec.y), width: spec.halo, height: spec.halo, marginLeft: -spec.halo / 2, marginTop: -spec.halo / 2 }, style]}>
      <View style={{ position: 'absolute', left: 0, top: 0, width: spec.halo, height: spec.halo, borderRadius: spec.halo / 2, backgroundColor: spec.color + '30' }} />
      <View style={{ position: 'absolute', left: dotOffset, top: dotOffset, width: spec.size, height: spec.size, borderRadius: spec.size / 2, backgroundColor: spec.color, shadowColor: spec.color, shadowOpacity: 0.9, shadowRadius: spec.size * 2, shadowOffset: { width: 0, height: 0 } }} />
    </Animated.View>
  );
}

export default function GlowParticles({ count }: Props) {
  const specs = useMemo(() => makeSpecs(count), [count]);
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>{specs.map((s) => <Particle key={s.id} spec={s} />)}</View>;
}
