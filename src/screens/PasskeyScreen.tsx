import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech'; // voice is used ONLY on this screen
import GradientBackground from '../components/GradientBackground';
import Keypad from '../components/Keypad';
import { config } from '../config';
import { colors, fonts } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Passkey'>;
type Status = 'idle' | 'ok' | 'bad';

const LENGTH = config.passkey.length;

function Lock({ color }: { color: string }) {
  return (
    <Svg width={60} height={68} viewBox="0 0 64 72">
      <Path
        d="M18 32 V22 C18 12 24 6 32 6 C40 6 46 12 46 22 V32"
        stroke={color}
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
      />
      <Rect x={8} y={30} width={48} height={38} rx={10} fill={color} />
      <Circle cx={32} cy={46} r={5} fill="#FFF9F3" />
      <Rect x={30} y={48} width={4} height={10} rx={2} fill="#FFF9F3" />
    </Svg>
  );
}

export default function PasskeyScreen({ navigation }: Props) {
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const attempts = useRef(0);
  const locked = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const shakeX = useSharedValue(0);

  useEffect(() => {
    return () => {
      timers.current.forEach(clearTimeout);
      Speech.stop();
    };
  }, []);

  const verify = (entered: string) => {
    locked.current = true;
    if (entered === config.passkey) {
      setStatus('ok');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      timers.current.push(setTimeout(() => navigation.replace('Unlocked'), 500));
      return;
    }

    setStatus('bad');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    shakeX.value = withSequence(
      withTiming(-12, { duration: 50 }),
      withTiming(12, { duration: 90 }),
      withTiming(-12, { duration: 90 }),
      withTiming(12, { duration: 90 }),
      withTiming(-8, { duration: 70 }),
      withTiming(0, { duration: 60 })
    );

    attempts.current += 1;
    const message = attempts.current === 1 ? config.voice.passkeyWrong1 : config.voice.passkeyWrong2;
    Speech.stop();
    Speech.speak(message, { language: 'en-US' });

    timers.current.push(
      setTimeout(() => {
        setCode('');
        setStatus('idle');
        locked.current = false;
      }, 550)
    );
  };

  const onDigit = (d: string) => {
    if (locked.current || code.length >= LENGTH) return;
    const next = code + d;
    setCode(next);
    if (next.length === LENGTH) verify(next);
  };
  const onClear = () => {
    if (!locked.current) setCode('');
  };
  const onDelete = () => {
    if (!locked.current) setCode((c) => c.slice(0, -1));
  };

  const dotColor = status === 'ok' ? colors.success : status === 'bad' ? colors.error : colors.rose;
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shakeX.value }] }));

  return (
    <GradientBackground>
      <Animated.View entering={FadeIn.duration(700)} style={styles.fill}>
        <Lock color={dotColor} />
        <Text style={styles.title}>{config.passkeyScreen.title}</Text>
        <Text style={styles.prompt}>{config.passkeyScreen.guessPrompt}</Text>

        <Animated.View style={[styles.dots, shakeStyle]}>
          {Array.from({ length: LENGTH }, (_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                { borderColor: dotColor },
                i < code.length && { backgroundColor: dotColor },
              ]}
            />
          ))}
        </Animated.View>
        <Text style={styles.hint}>{config.passkeyScreen.hint}</Text>

        <View style={styles.pad}>
          <Keypad onDigit={onDigit} onClear={onClear} onDelete={onDelete} />
        </View>
      </Animated.View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  title: { fontFamily: fonts.title, fontSize: 40, color: colors.text, marginTop: 6 },
  prompt: {
    fontFamily: fonts.body,
    fontSize: 23,
    lineHeight: 28,
    color: colors.textSoft,
    textAlign: 'center',
    marginTop: 4,
    maxWidth: 320,
  },
  dots: { flexDirection: 'row', gap: 10, marginTop: 20 },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2 },
  hint: { fontFamily: fonts.body, fontSize: 20, color: colors.textSoft, marginTop: 8 },
  pad: { marginTop: 18 },
});
