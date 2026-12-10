import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeIn } from 'react-native-reanimated';
import GradientBackground from '../components/GradientBackground';
import PrimaryButton from '../components/PrimaryButton';
import GiftBox from '../components/GiftBox';
import SparkleMessage from '../components/SparkleMessage';
import { extraConfig } from '../extraConfig';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'BeautyMessage'>;

// Separate screen after she picks a photo: your GIF (assets/gift) + "No, you are the most beautiful".
export default function BeautyMessageScreen({ navigation }: Props) {
  const { width, height } = useWindowDimensions();
  const cfg = extraConfig.beautyMessage;
  const gifSize = Math.round(Math.min((width * cfg.gifWidthPercent) / 100, cfg.gifMaxSize, height * 0.32));

  const [showMessage, setShowMessage] = useState(false);
  const [showContinue, setShowContinue] = useState(false);
  const leaving = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const goNext = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    navigation.replace('Angry');
  }, [navigation]);

  useEffect(() => {
    timers.current.push(setTimeout(() => setShowMessage(true), cfg.gifDelayMs + 600));
    timers.current.push(setTimeout(() => setShowContinue(true), cfg.continueDelayMs));
    if (cfg.autoAdvanceMs > 0) {
      timers.current.push(setTimeout(goNext, cfg.autoAdvanceMs));
    }
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, [goNext]);

  return (
    <GradientBackground>
      <View style={styles.center}>
        <GiftBox size={gifSize} delayMs={cfg.gifDelayMs} />

        <View style={styles.messageArea}>
          {showMessage && <SparkleMessage text={cfg.text} screenWidth={width} />}
        </View>

        <View style={styles.continueArea}>
          {showContinue && (
            <Animated.View entering={FadeIn.duration(500)}>
              <PrimaryButton label={cfg.continueLabel} onPress={goNext} />
            </Animated.View>
          )}
        </View>
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  messageArea: { minHeight: 130, marginTop: 24, alignItems: 'center', justifyContent: 'center' },
  continueArea: { minHeight: 76, marginTop: 10, alignItems: 'center', justifyContent: 'center' },
});
