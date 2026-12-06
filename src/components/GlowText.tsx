import React, { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { fonts } from '../theme';

type Props = { text: string; visible: boolean; fadeInMs: number; fadeOutMs: number; fontSize: number };

export default function GlowText({ text, visible, fadeInMs, fadeOutMs, fontSize }: Props) {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.94);
  const ty = useSharedValue(10);
  const glow = useSharedValue(30);
  const mounted = useRef(false);

  useEffect(() => {
    if (visible) {
      if (opacity.value < 0.02) { scale.value = 0.94; ty.value = 10; glow.value = 30; }
      opacity.value = withTiming(1, { duration: fadeInMs, easing: Easing.out(Easing.quad) });
      scale.value = withTiming(1, { duration: fadeInMs, easing: Easing.out(Easing.cubic) });
      ty.value = withTiming(0, { duration: fadeInMs, easing: Easing.out(Easing.cubic) });
      glow.value = withSequence(
        withTiming(12, { duration: fadeInMs, easing: Easing.out(Easing.quad) }),
        withRepeat(withSequence(
          withTiming(16, { duration: 1000, easing: Easing.inOut(Easing.sin) }),
          withTiming(10, { duration: 1000, easing: Easing.inOut(Easing.sin) })
        ), -1, false)
      );
    } else if (mounted.current) {
      opacity.value = withTiming(0, { duration: fadeOutMs, easing: Easing.in(Easing.quad) });
      scale.value = withTiming(1.04, { duration: fadeOutMs, easing: Easing.linear });
      glow.value = withTiming(30, { duration: fadeOutMs, easing: Easing.linear });
    }
    mounted.current = true;
  }, [visible]);

  useEffect(() => () => {
    cancelAnimation(opacity); cancelAnimation(scale); cancelAnimation(ty); cancelAnimation(glow);
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    textShadowRadius: glow.value,
    transform: [{ translateY: ty.value }, { scale: scale.value }],
  }));

  return <Animated.Text style={[styles.text, { fontSize, lineHeight: Math.round(fontSize * 1.3) }, animStyle]}>{text}</Animated.Text>;
}

const styles = StyleSheet.create({
  text: {
    fontFamily: fonts.bodyBold, color: '#FFFFFF', textAlign: 'center',
    textShadowColor: 'rgba(255,255,255,0.75)', textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 30, includeFontPadding: false,
  },
});
