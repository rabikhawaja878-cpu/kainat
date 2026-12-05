import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import GradientBackground from '../components/GradientBackground';
import PrimaryButton from '../components/PrimaryButton';
import { config } from '../config';
import { colors, fonts, shadows } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Poem'>;

const START_MS = 800;
const STAGGER_MS = 430;
const BAR_MS = 550;

type Token = { text: string; color?: string; order: number };

function Word({ token, fontSize }: { token: Token; fontSize: number }) {
  const p = useSharedValue(0);
  const w = useSharedValue(0);

  useEffect(() => {
    if (token.color) {
      p.value = withDelay(
        START_MS + token.order * STAGGER_MS,
        withTiming(1, { duration: BAR_MS, easing: Easing.out(Easing.cubic) })
      );
    }
  }, []);

  // scaleX grows the bar from its left edge (translateX compensates the centered scale)
  const barStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -((w.value + 8) * (1 - p.value)) / 2 }, { scaleX: p.value }],
  }));

  return (
    <View style={styles.wordBox} onLayout={(e) => (w.value = e.nativeEvent.layout.width)}>
      {token.color ? (
        <Animated.View style={[styles.bar, { backgroundColor: token.color }, barStyle]} />
      ) : null}
      <Text style={[styles.word, { fontSize, lineHeight: fontSize * 1.25 }]}>{token.text}</Text>
    </View>
  );
}

export default function PoemScreen({ navigation }: Props) {
  const { width } = useWindowDimensions();
  const [showContinue, setShowContinue] = useState(false);
  const leaving = useRef(false);

  const { rows, total } = useMemo(() => {
    let order = 0;
    const built: Token[][] = config.poem.lines.map((line) =>
      line
        .split(' ')
        .filter(Boolean)
        .map((text) => {
          const clean = text.replace(/[^a-zA-Z]/g, '').toLowerCase();
          const hit = config.poem.highlightedWords.find((h) => h.word.toLowerCase() === clean);
          return { text, color: hit ? hit.color : undefined, order: hit ? order++ : -1 };
        })
    );
    return { rows: built, total: order };
  }, []);

  useEffect(() => {
    const t = setTimeout(
      () => setShowContinue(true),
      START_MS + Math.max(0, total - 1) * STAGGER_MS + BAR_MS + 300
    );
    return () => clearTimeout(t);
  }, [total]);

  const goNext = () => {
    if (leaving.current) return;
    leaving.current = true;
    navigation.replace('Passkey');
  };

  const fontSize = Math.min(36, width * 0.085);

  return (
    <GradientBackground>
      <View style={styles.center}>
        <Animated.View entering={FadeInDown.duration(900)} style={styles.card}>
          {rows.map((tokens, i) => (
            <View key={i} style={styles.line}>
              {tokens.map((t, j) => (
                <Word key={j} token={t} fontSize={fontSize} />
              ))}
            </View>
          ))}
        </Animated.View>

        <View style={styles.btnArea}>
          {showContinue && (
            <Animated.View entering={FadeIn.duration(600)}>
              <PrimaryButton label={config.poem.continueLabel} onPress={goNext} />
            </Animated.View>
          )}
        </View>
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22 },
  card: {
    width: '100%',
    maxWidth: 520,
    paddingVertical: 32,
    paddingHorizontal: 20,
    borderRadius: 28,
    backgroundColor: colors.glass,
    borderWidth: 1.5,
    borderColor: colors.glassBorder,
    ...shadows.card,
  },
  line: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginVertical: 6 },
  wordBox: { marginHorizontal: 4, justifyContent: 'center' },
  bar: { position: 'absolute', left: -4, right: -4, bottom: 4, height: '55%', borderRadius: 10 },
  word: { fontFamily: fonts.bodyBold, color: colors.text, includeFontPadding: false },
  btnArea: { minHeight: 90, marginTop: 30, alignItems: 'center', justifyContent: 'center' },
});
