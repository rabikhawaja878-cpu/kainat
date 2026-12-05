import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import GradientBackground from '../components/GradientBackground';
import FallingRoses, { ROSES_MAX_DELAY, ROSES_MAX_DURATION } from '../components/FallingRoses';
import { config } from '../config';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'RoseIntro'>;

export default function RoseIntroScreen({ navigation }: Props) {
  const opacity = useSharedValue(1);

  useEffect(() => {
    const fadeAt = ROSES_MAX_DELAY + ROSES_MAX_DURATION + config.roseIntro.holdMs;
    const t1 = setTimeout(() => {
      opacity.value = withTiming(0, { duration: 600 });
    }, fadeAt);
    const t2 = setTimeout(() => navigation.replace('Title'), fadeAt + 640);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [navigation]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <GradientBackground>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
        <FallingRoses count={52} />
      </Animated.View>
    </GradientBackground>
  );
}
