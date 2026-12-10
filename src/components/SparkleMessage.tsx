import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { colors, fonts } from '../theme';

const STAR = 'M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0 Z';

const SPARKLES = [
  { left: '2%', top: '-12%', size: 16 },
  { left: '90%', top: '-8%', size: 14 },
  { left: '-3%', top: '66%', size: 12 },
  { left: '95%', top: '74%', size: 18 },
  { left: '26%', top: '-26%', size: 12 },
  { left: '68%', top: '-28%', size: 16 },
  { left: '30%', top: '104%', size: 14 },
  { left: '74%', top: '108%', size: 12 },
] as const;

function Sparkle({ left, top, size, delay }: { left: string; top: string; size: number; delay: number }) {
  const v = useSharedValue(0);
  useEffect(() => {
    v.value = withDelay(
      delay,
      withRepeat(withSequence(withTiming(1, { duration: 520 }), withTiming(0.15, { duration: 520 })), -1, false)
    );
  }, []);
  const style = useAnimatedStyle(() => ({
    opacity: v.value,
    transform: [{ scale: 0.4 + v.value * 0.9 }, { rotate: `${v.value * 45}deg` }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: 'absolute', left: left as any, top: top as any, width: size, height: size }, style]}
    >
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d={STAR} fill="#FFC857" />
      </Svg>
    </Animated.View>
  );
}

// Big Dancing Script message on a soft pink glow pill: pops in with a spring, then pulses gently.
// About 8 small sparkles twinkle around it.
export default function SparkleMessage({ text, screenWidth }: { text: string; screenWidth: number }) {
  const scale = useSharedValue(0.3);
  useEffect(() => {
    scale.value = withSequence(
      withSpring(1, { damping: 7, stiffness: 130 }),
      withRepeat(withSequence(withTiming(1.05, { duration: 700 }), withTiming(1, { duration: 700 })), -1, false)
    );
  }, []);
  const pillStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const fontSize = Math.min(34, screenWidth * 0.08);

  return (
    <View style={[styles.messageWrap, { maxWidth: screenWidth - 48 }]}>
      {SPARKLES.map((s, i) => (
        <Sparkle key={i} left={s.left} top={s.top} size={s.size} delay={i * 180} />
      ))}
      <Animated.View style={[styles.pill, pillStyle]}>
        <Text style={[styles.message, { fontSize, lineHeight: fontSize * 1.3 }]}>{text}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  messageWrap: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  pill: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 32,
    backgroundColor: 'rgba(255,182,200,0.5)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.9)',
    shadowColor: '#FF6F91',
    shadowOpacity: 0.7,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  message: { fontFamily: fonts.title, color: colors.text, textAlign: 'center' },
});
