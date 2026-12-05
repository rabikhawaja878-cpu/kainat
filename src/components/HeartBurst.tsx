import React, { useEffect, useMemo } from 'react';
import { View } from 'react-native';
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

const HEART = 'M12 21.35 L10.55 20.03 C5.4 15.36 2 12.28 2 8.5 C2 5.42 4.42 3 7.5 3 C9.24 3 10.91 3.81 12 5.09 C13.09 3.81 14.76 3 16.5 3 C19.58 3 22 5.42 22 8.5 C22 12.28 18.6 15.36 13.45 20.04 L12 21.35 Z';
const COLORS = ['#FF4D6D', '#FF8FA3', '#E5486B', '#FFB3C1', '#FF6F91'];

type Props = {
  trigger: number; // increase this number to fire the burst
  count?: number;
  x?: number; // anchor inside the parent (default: parent center)
  y?: number;
};

type Spec = { id: number; angle: number; distance: number; size: number; color: string; rot: number };

function Heart({ spec, p }: { spec: Spec; p: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const t = p.value;
    const e = 1 - (1 - t) * (1 - t) * (1 - t);
    return {
      opacity: interpolate(t, [0, 0.08, 0.65, 1], [0, 1, 1, 0]),
      transform: [
        { translateX: Math.cos(spec.angle) * spec.distance * e },
        { translateY: Math.sin(spec.angle) * spec.distance * e - 24 * t },
        { scale: interpolate(t, [0, 0.25, 1], [0.2, 1.15, 0.8]) },
        { rotate: \`${spec.rot * t}deg\` },
      ],
    };
  });
  return (
    <Animated.View
      style={[{ position: 'absolute', left: -spec.size / 2, top: -spec.size / 2, width: spec.size, height: spec.size }, style]}
    >
      <Svg width={spec.size} height={spec.size} viewBox="0 0 24 24">
        <Path d={HEART} fill={spec.color} />
      </Svg>
    </Animated.View>
  );
}

export default function HeartBurst({ trigger, count = 14, x, y }: Props) {
  const p = useSharedValue(0);

  const specs = useMemo<Spec[]>(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        angle: (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.4,
        distance: 90 + Math.random() * 90,
        size: 20 + Math.random() * 16,
        color: COLORS[i % COLORS.length],
        rot: (Math.random() - 0.5) * 240,
      })),
    [count]
  );

  useEffect(() => {
    if (trigger <= 0) return;
    p.value = 0;
    p.value = withTiming(1, { duration: 1100, easing: Easing.linear });
  }, [trigger]);

  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', left: x ?? '50%', top: y ?? '50%', width: 0, height: 0 }}
    >
      {specs.map((s) => (
        <Heart key={s.id} spec={s} p={p} />
      ))}
    </View>
  );
}
