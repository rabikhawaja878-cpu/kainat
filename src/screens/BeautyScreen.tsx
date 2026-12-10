import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import GradientBackground from '../components/GradientBackground';
import BeautyPhotoCard from '../components/BeautyPhotoCard';
import HeartBurst from '../components/HeartBurst';
import { config } from '../config';
import { extraConfig } from '../extraConfig';
import { beautyLeft, beautyRight } from '../generated/media';
import { colors, fonts } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Beauty'>;
type Side = 'left' | 'right';

export default function BeautyScreen({ navigation }: Props) {
  const { width } = useWindowDimensions();
  const cardW = Math.min((width - 40 - 16) / 2, 220);

  const [selected, setSelected] = useState<Side | null>(null);
  const [shakeL, setShakeL] = useState(0);
  const [shakeR, setShakeR] = useState(0);
  const [burst, setBurst] = useState(0);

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
    // the message + GIF are on their own screen
    navigation.replace('BeautyMessage');
  }, [navigation]);

  const onPick = (side: Side) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
    if (side === 'left') setShakeL((n) => n + 1);
    else setShakeR((n) => n + 1);

    if (!firstTap.current) return; // later taps only repeat shake + haptic
    firstTap.current = false;
    setSelected(side);
    setBurst(1);
    timers.current.push(setTimeout(goNext, extraConfig.beautyMessage.openAfterPickMs));
  };

  const stateOf = (side: Side) => (selected === null ? 'idle' : selected === side ? 'selected' : 'dimmed');
  const titleSize = Math.min(48, width * 0.115);

  return (
    <GradientBackground>
      <ScrollView bounces={false} showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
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
});
