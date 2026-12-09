import React, { useEffect, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  ZoomIn,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import HeartBurst from './HeartBurst';
import { thankYouImage } from '../generated/media';
import { extraConfig } from '../extraConfig';
import { colors, fonts } from '../theme';

const HEART = 'M12 21.35 L10.55 20.03 C5.4 15.36 2 12.28 2 8.5 C2 5.42 4.42 3 7.5 3 C9.24 3 10.91 3.81 12 5.09 C13.09 3.81 14.76 3 16.5 3 C19.58 3 22 5.42 22 8.5 C22 12.28 18.6 15.36 13.45 20.04 L12 21.35 Z';

function BigHeart({ size }: { size: number }) {
  const v = useSharedValue(0);

  useEffect(() => {
    v.value = withRepeat(withTiming(1, { duration: 700, easing: Easing.inOut(Easing.quad) }), -1, true);
    return () => cancelAnimation(v);
  }, []);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: 0.92 + v.value * 0.16 }] }));

  return (
    <Animated.View style={style}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d={HEART} fill={colors.rose} />
      </Svg>
    </Animated.View>
  );
}

// Full-screen "Thank you" shown after she presses Yes on "Do you love me?".
// Shows your uploaded GIF (assets/thank-you) or a pulsing heart, plus the text from extraConfig.
export default function ThankYouOverlay() {
  const { width } = useWindowDimensions();
  const cfg = extraConfig.thankYou;
  const size = Math.round(Math.min((width * cfg.widthPercent) / 100, cfg.maxSize));
  const fontSize = Math.round(Math.min(52, width * 0.125));
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setBurst(1), 350);
    return () => clearTimeout(t);
  }, []);

  return (
    <Animated.View entering={FadeIn.duration(350)} style={styles.overlay}>
      <Animated.View entering={ZoomIn.delay(150).duration(550)}>
        {thankYouImage ? (
          <View style={{ width: size, height: size }}>
            <ExpoImage
              source={thankYouImage as unknown as number}
              style={{ width: size, height: size }}
              contentFit="contain"
              transition={0}
            />
          </View>
        ) : (
          <BigHeart size={Math.round(size * 0.7)} />
        )}
      </Animated.View>

      {cfg.text ? (
        <Animated.Text
          entering={FadeInDown.delay(500).duration(600)}
          style={[styles.text, { fontSize, lineHeight: Math.round(fontSize * 1.3) }]}
        >
          {cfg.text}
        </Animated.Text>
      ) : null}

      <HeartBurst trigger={burst} count={14} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: 'rgba(255,244,236,0.93)',
  },
  text: {
    fontFamily: fonts.title,
    color: colors.text,
    textAlign: 'center',
    marginTop: 18,
  },
});
