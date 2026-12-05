import React, { useEffect, useMemo } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import RoseSvg from './RoseSvg';

// Every rose starts after at most ROSES_MAX_DELAY ms and falls for at most ROSES_MAX_DURATION ms.
export const ROSES_MAX_DELAY = 1400;
export const ROSES_MAX_DURATION = 2300;

const PALETTE = ['#FFFFFF', '#FFFFFF', '#FF8FA3', '#F8A5C2', '#FF7F6B', '#FFB3A7', '#E5486B'];

type Props = {
  count?: number;
  minSize?: number;
  maxSize?: number;
  colors?: string[];
};

type Spec = {
  id: number;
  size: number;
  color: string;
  x: number;
  targetY: number;
  delay: number;
  duration: number;
  sway: number;
  cycles: number;
  spin: number;
  finalRot: number;
};

function makeSpecs(count: number, width: number, height: number, minSize: number, maxSize: number, palette: string[]): Spec[] {
  const cols = Math.max(3, Math.round(Math.sqrt((count * width) / height)));
  const rows = Math.ceil(count / cols);
  const cw = width / cols;
  const ch = height / rows;
  const specs: Spec[] = [];
  for (let i = 0; i < count; i++) {
    const size = minSize + Math.random() * (maxSize - minSize);
    const cx = ((i % cols) + 0.5) * cw + (Math.random() - 0.5) * cw * 0.7;
    const cy = (Math.floor(i / cols) + 0.5) * ch + (Math.random() - 0.5) * ch * 0.7;
    specs.push({
      id: i,
      size,
      color: palette[Math.floor(Math.random() * palette.length)],
      x: cx - size / 2,
      targetY: cy - size / 2,
      delay: Math.random() * ROSES_MAX_DELAY,
      duration: ROSES_MAX_DURATION - 800 + Math.random() * 800,
      sway: 14 + Math.random() * 26,
      cycles: 1.5 + Math.random() * 1.5,
      spin: (Math.random() < 0.5 ? -1 : 1) * (200 + Math.random() * 200),
      finalRot: (Math.random() - 0.5) * 50,
    });
  }
  return specs;
}

function FallingRose({ spec }: { spec: Spec }) {
  const p = useSharedValue(0);

  useEffect(() => {
    p.value = withDelay(
      spec.delay,
      withTiming(1, { duration: spec.duration, easing: Easing.out(Easing.quad) })
    );
  }, []);

  const style = useAnimatedStyle(() => {
    const t = p.value;
    return {
      transform: [
        { translateY: interpolate(t, [0, 1], [-spec.size - 80, spec.targetY]) },
        { translateX: Math.sin(t * Math.PI * spec.cycles) * spec.sway * (1 - t) },
        { rotate: \`${(1 - t) * spec.spin + spec.finalRot}deg\` },
      ],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: 'absolute', left: spec.x, top: 0, width: spec.size, height: spec.size }, style]}
    >
      <RoseSvg size={spec.size} color={spec.color} />
    </Animated.View>
  );
}

export default function FallingRoses({ count = 52, minSize = 56, maxSize = 100, colors }: Props) {
  const { width, height } = useWindowDimensions();
  const specs = useMemo(
    () => makeSpecs(count, width, height, minSize, maxSize, colors && colors.length ? colors : PALETTE),
    [count, width, height, minSize, maxSize, colors]
  );
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {specs.map((s) => (
        <FallingRose key={s.id} spec={s} />
      ))}
    </View>
  );
}
