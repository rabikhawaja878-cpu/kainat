import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import GradientBackground from '../components/GradientBackground';
import PrimaryButton from '../components/PrimaryButton';
import BeautyPhotoCard from '../components/BeautyPhotoCard';
import HeartBurst from '../components/HeartBurst';
import GiftBox from '../components/GiftBox';
import { config } from '../config';
import { extraConfig } from '../extraConfig';
import { beautyLeft, beautyRight } from '../generated/media';
import { colors, fonts } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Beauty'>;
type Side = 'left' | 'right';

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

function SparkleMessage({ text, screenWidth }: { text: string; screenWidth: number }) {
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

export default function BeautyScreen({ navigation }: Props) {
  const { width } = useWindowDimensions();
  const cardW = Math.min((width - 40 - 16) / 2, 220);
  const giftSize = Math.round(Math.min((width * extraConfig.gift.widthPercent) / 100, extraConfig.gift.maxSize));

  const [selected, setSelected] = useState<Side | null>(null);
  const [shakeL, setShakeL] = useState(0);
  const [shakeR, setShakeR] = useState(0);
  const [burst, setBurst] = useState(0);
  const [showContinue, setShowContinue] = useState(false);

  const scrollRef = useRef<ScrollView>(null);
  const firstTap = useRef(true);
  const leaving = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, []);

  const goNext = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    navigation.replace('Angry');
  }, [navigation]);

  const onPick = (side: Side) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
    if (side === 'left') setShakeL((n) => n + 1);
    else setShakeR((n) => n + 1);

    if (!firstTap.current) return; // later taps only repeat shake + haptic
    firstTap.current = false;
    setSelected(side);
    setBurst(1);
    timers.current.push(setTimeout(() => setShowContinue(true), 900));
    // on small phones the gift and the button may be below the screen: scroll down to them
    timers.current.push(setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 1000));
    if (config.beauty.autoAdvanceMs > 0) {
      timers.current.push(setTimeout(goNext, config.beauty.autoAdvanceMs));
    }
  };

  const stateOf = (side: Side) => (selected === null ? 'idle' : selected === side ? 'selected' : 'dimmed');
  const titleSize = Math.min(48, width * 0.115);

  return (
    <GradientBackground>
      <ScrollView
        ref={scrollRef}
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Animated.Text
          entering={FadeIn.duration(800)}
          style={[styles.title, { fontSize: titleSize, lineHeight: titleSize * 1.3 }]}
        >
          {config.beauty.title}
        </Animated.Text>
        <Animated.Text entering={FadeIn.delay(400).duration(800)} style={styles.hint}>
          {config.beauty.hint}
        </Animated.Text>

        <View style={styles.row}>
          <BeautyPhotoCard
            variant="left"
            source={beautyLeft}
            width={cardW}
            state={stateOf('left')}
            shakeTrigger={shakeL}
            onPress={() => onPick('left')}
          />
          <BeautyPhotoCard
            variant="right"
            source={beautyRight}
            width={cardW}
            state={stateOf('right')}
            shakeTrigger={shakeR}
            onPress={() => onPick('right')}
          />
          <HeartBurst trigger={burst} count={14} />
        </View>

        <View style={styles.messageArea}>
          {selected !== null && <SparkleMessage text={config.beauty.message} screenWidth={width} />}
        </View>

        <View style={[styles.giftArea, { height: giftSize }]}>
          {selected !== null && <GiftBox size={giftSize} delayMs={extraConfig.gift.delayMs} />}
        </View>

        <View style={styles.continueArea}>
          {showContinue && (
            <Animated.View entering={FadeIn.duration(500)}>
              <PrimaryButton label={config.beauty.continueLabel} onPress={goNext} />
            </Animated.View>
          )}
        </View>
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  title: { fontFamily: fonts.title, color: colors.text, textAlign: 'center' },
  hint: { fontFamily: fonts.body, fontSize: 26, color: colors.textSoft, marginTop: 6, marginBottom: 22 },
  row: { flexDirection: 'row', gap: 16, alignItems: 'center', justifyContent: 'center' },
  messageArea: { minHeight: 100, marginTop: 28, alignItems: 'center', justifyContent: 'center' },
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
  giftArea: { marginTop: 8, alignItems: 'center', justifyContent: 'center' },
  continueArea: { minHeight: 76, marginTop: 10, alignItems: 'center', justifyContent: 'center' },
});
