import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { fonts } from '../theme';
import { songIntroConfig } from '../songIntroConfig';
import type { GradientVariant } from '../songIntroConfig';
type Props = { label: string; variant: GradientVariant; onPress: () => void; size?: number };
export default function GradientButton({ label, variant, onPress, size }: Props) {
  const colors = songIntroConfig.colors.gradients[variant]; const fontSize = size ?? songIntroConfig.fontSizes.button;
  const press = useSharedValue(1), pulse = useSharedValue(1), halo = useSharedValue(0);
  useEffect(() => {
    pulse.value = withRepeat(withTiming(1.04, { duration: 800, easing: Easing.inOut(Easing.sin) }), -1, true);
    halo.value = withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => { cancelAnimation(pulse); cancelAnimation(halo); };
  }, []);
  const wrapStyle = useAnimatedStyle(() => ({ transform: [{ scale: press.value * pulse.value }] }));
  const haloStyle = useAnimatedStyle(() => ({ opacity: 0.25 + halo.value * 0.2, transform: [{ scale: 1.1 + halo.value * 0.1 }] }));
  return <Animated.View style={[styles.wrap, wrapStyle]}>
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.halo, { backgroundColor: colors[0] }, haloStyle]} />
    <Pressable onPressIn={() => { press.value = withSpring(0.95, { damping: 14, stiffness: 220 }); }} onPressOut={() => { press.value = withSpring(1, { damping: 10, stiffness: 180 }); }} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); onPress(); }}>
      <View style={[styles.shadowPill, { backgroundColor: colors[0], shadowColor: colors[0] }]}>
        <LinearGradient colors={colors} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.pill}><Text style={[styles.label, { fontSize, lineHeight: Math.round(fontSize * 1.25) }]}>{label}</Text></LinearGradient>
      </View>
    </Pressable>
  </Animated.View>;
}
const styles = StyleSheet.create({
  wrap: { alignSelf: 'center' }, halo: { borderRadius: 999 },
  shadowPill: { borderRadius: 999, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.75, shadowRadius: 16, elevation: 12 },
  pill: { borderRadius: 999, paddingHorizontal: 34, paddingVertical: 14, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: fonts.bodyBold, color: '#FFFFFF', textAlign: 'center', includeFontPadding: false },
});
