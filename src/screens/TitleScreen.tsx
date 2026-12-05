import React, { useCallback, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import GradientBackground from '../components/GradientBackground';
import { config } from '../config';
import { colors, fonts } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Title'>;

function CoupleIllustration({ size }: { size: number }) {
  return (
    <Svg width={size} height={size * 0.85} viewBox="0 0 240 204">
      <Ellipse cx={120} cy={188} rx={78} ry={8} fill="rgba(139,30,45,0.14)" />
      <Path d="M120 66 C70 34 100 2 120 28 C140 2 170 34 120 66 Z" fill="#E5486B" />
      <Path d="M54 44 C40 34 50 22 56 30 C62 22 72 34 54 44 Z" fill="#FF8FA3" />
      <Path d="M190 54 C176 44 186 32 192 40 C198 32 208 44 190 54 Z" fill="#FFB3C1" />

      {/* left person */}
      <Circle cx={95} cy={96} r={19} fill="#4A2C2A" />
      <Circle cx={95} cy={101} r={15} fill="#FFD9B8" />
      <Path d="M77 182 L81 126 Q95 114 109 126 L113 182 Z" fill="#7A9CC6" />
      <Path d="M86 182 L86 160 M104 182 L104 160" stroke="#5E7EA6" strokeWidth={2} />

      {/* right person */}
      <Path d="M126 100 C124 82 166 82 164 100 L168 128 L122 128 Z" fill="#5A2E22" />
      <Circle cx={145} cy={101} r={15} fill="#FFD9B8" />
      <Path d="M145 122 L172 182 L118 182 Z" fill="#E5486B" />

      {/* holding hands */}
      <Path d="M108 140 L130 144" stroke="#FFD9B8" strokeWidth={6} strokeLinecap="round" />
      <Circle cx={95} cy={101} r={2} fill="#3B2A2A" opacity={0} />
      <Circle cx={90} cy={101} r={1.8} fill="#3B2A2A" />
      <Circle cx={100} cy={101} r={1.8} fill="#3B2A2A" />
      <Circle cx={140} cy={101} r={1.8} fill="#3B2A2A" />
      <Circle cx={150} cy={101} r={1.8} fill="#3B2A2A" />
      <Path d="M91 108 Q95 111 99 108" stroke="#B5524F" strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <Path d="M141 108 Q145 111 149 108" stroke="#B5524F" strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

export default function TitleScreen({ navigation }: Props) {
  const { width } = useWindowDimensions();
  const leaving = useRef(false);
  const bob = useSharedValue(0);

  useEffect(() => {
    bob.value = withRepeat(
      withSequence(
        withTiming(-8, { duration: 700, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 700, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      false
    );
  }, []);

  const goNext = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    navigation.replace('Poem');
  }, [navigation]);

  const pan = Gesture.Pan()
    .activeOffsetY([-15, 10000])
    .failOffsetX([-40, 40])
    .onEnd((e) => {
      if (e.translationY < -50) runOnJS(goNext)();
    });
  const tap = Gesture.Tap().onEnd(() => {
    runOnJS(goNext)();
  });
  const gesture = Gesture.Race(pan, tap);

  const bobStyle = useAnimatedStyle(() => ({ transform: [{ translateY: bob.value }] }));
  const titleSize = Math.min(56, width * 0.13);

  return (
    <GradientBackground>
      <GestureDetector gesture={gesture}>
        <View style={styles.fill}>
          <Animated.View entering={FadeInDown.duration(900)}>
            <CoupleIllustration size={Math.min(300, width * 0.78)} />
          </Animated.View>

          <Animated.Text
            entering={FadeIn.delay(500).duration(900)}
            style={[styles.title, { fontSize: titleSize, lineHeight: titleSize * 1.3 }]}
          >
            {config.title.line}
          </Animated.Text>
          <Animated.Text entering={FadeIn.delay(1000).duration(900)} style={styles.subtitle}>
            {config.title.subtitle}
          </Animated.Text>

          <Animated.View entering={FadeIn.delay(1600).duration(900)} style={styles.hintWrap}>
            <Animated.View style={[styles.hintInner, bobStyle]}>
              <Text style={styles.chevron}>⌃</Text>
              <Text style={styles.hint}>{config.title.hint}</Text>
            </Animated.View>
          </Animated.View>
        </View>
      </GestureDetector>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  title: { fontFamily: fonts.title, color: colors.text, textAlign: 'center', marginTop: 10 },
  subtitle: { fontFamily: fonts.body, fontSize: 28, color: colors.textSoft, textAlign: 'center', marginTop: 6 },
  hintWrap: { position: 'absolute', bottom: 28, left: 0, right: 0, alignItems: 'center' },
  hintInner: { alignItems: 'center' },
  chevron: { fontFamily: fonts.bodyBold, fontSize: 30, color: colors.rose, lineHeight: 30 },
  hint: { fontFamily: fonts.body, fontSize: 22, color: colors.textSoft },
});
