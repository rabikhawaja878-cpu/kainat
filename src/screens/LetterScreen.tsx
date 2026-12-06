import React, { useCallback, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeIn } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import GradientBackground from '../components/GradientBackground';
import Typewriter from '../components/Typewriter';
import { config } from '../config';
import { colors, fonts, shadows } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Letter'>;

const HEART = 'M12 21.35 L10.55 20.03 C5.4 15.36 2 12.28 2 8.5 C2 5.42 4.42 3 7.5 3 C9.24 3 10.91 3.81 12 5.09 C13.09 3.81 14.76 3 16.5 3 C19.58 3 22 5.42 22 8.5 C22 12.28 18.6 15.36 13.45 20.04 L12 21.35 Z';

export default function LetterScreen({ navigation }: Props) {
  const scrollRef = useRef<ScrollView>(null);
  const [finishNow, setFinishNow] = useState(false);
  const [done, setDone] = useState(false);

  const scrollDown = useCallback(() => {
    scrollRef.current?.scrollToEnd({ animated: false });
  }, []);

  const goBack = () => {
    if (navigation.canGoBack()) navigation.goBack();
    else navigation.navigate('Gallery');
  };

  return (
    <GradientBackground>
      <View style={styles.top}>
        <Pressable onPress={goBack} style={styles.back} hitSlop={10}>
          <Text style={styles.backText}>{config.letter.backButton}</Text>
        </Pressable>
        <Text style={styles.title}>{config.letter.title}</Text>
        <View style={styles.back} />
      </View>

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        onContentSizeChange={() => {
          if (!done) scrollDown();
        }}
      >
        {!done && <Text style={styles.tapHint}>{config.letter.tapHint}</Text>}

        <View style={styles.rotated}>
          <Pressable onPress={() => setFinishNow(true)}>
            <View style={styles.paper}>
              <Typewriter
                text={config.letter.text}
                speed={34}
                finishNow={finishNow}
                onProgress={scrollDown}
                onDone={() => setDone(true)}
                style={styles.letterText}
              />
              {done && (
                <Animated.Text entering={FadeIn.duration(800)} style={styles.signature}>
                  {config.letter.signature}
                </Animated.Text>
              )}
            </View>
          </Pressable>
        </View>

        {done && (
          <Animated.View entering={FadeIn.delay(500).duration(700)} style={styles.heartWrap}>
            <Pressable onPress={() => navigation.navigate('SongIntro')} style={styles.heartBtn}>
              <Svg width={34} height={34} viewBox="0 0 24 24">
                <Path d={HEART} fill="#FFFFFF" />
              </Svg>
            </Pressable>
          </Animated.View>
        )}
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  back: { width: 90 },
  backText: { fontFamily: fonts.bodyBold, fontSize: 24, color: colors.text },
  title: { fontFamily: fonts.title, fontSize: 38, color: colors.text },
  scroll: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 40, alignItems: 'center' },
  tapHint: { fontFamily: fonts.body, fontSize: 20, color: colors.textSoft, marginBottom: 10 },
  rotated: { width: '100%', maxWidth: 520, transform: [{ rotate: '-1deg' }] },
  paper: {
    backgroundColor: colors.paper,
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 28,
    borderWidth: 1,
    borderColor: '#F1E3CF',
    minHeight: 200,
    ...shadows.card,
  },
  letterText: { fontFamily: fonts.body, fontSize: 25, lineHeight: 33, color: colors.text },
  signature: {
    fontFamily: fonts.bodyBold,
    fontSize: 30,
    color: colors.rose,
    textAlign: 'right',
    marginTop: 18,
  },
  heartWrap: { marginTop: 28, alignItems: 'center' },
  heartBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.rose,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.soft,
  },
});
