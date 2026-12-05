import React from 'react';
import { Image, ImageSourcePropType, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { BounceIn } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { colors, fonts, shadows } from '../theme';

export const ROTATIONS = [-5, 3, -2, 6, -4, 2, -6, 4];

const GRADIENTS: [string, string][] = [
  ['#FFD1DC', '#FFB3C6'],
  ['#FFE0B2', '#FFB4A2'],
  ['#E2D1F9', '#FFC8DD'],
  ['#CDEAC0', '#FFE5B4'],
  ['#FFC9DE', '#F8A5C2'],
  ['#D8EFFF', '#FFD6E0'],
];

const HEART = 'M12 21.35 L10.55 20.03 C5.4 15.36 2 12.28 2 8.5 C2 5.42 4.42 3 7.5 3 C9.24 3 10.91 3.81 12 5.09 C13.09 3.81 14.76 3 16.5 3 C19.58 3 22 5.42 22 8.5 C22 12.28 18.6 15.36 13.45 20.04 L12 21.35 Z';

type Props = {
  source?: ImageSourcePropType;
  caption?: string;
  width: number;
  index: number;
  delay?: number;
  showCaption?: boolean;
  onPress?: () => void;
};

export default function PolaroidCard({ source, caption, width, index, delay = 0, showCaption = true, onPress }: Props) {
  const inner = width - 16;
  const rotation = ROTATIONS[index % ROTATIONS.length];
  const g = GRADIENTS[index % GRADIENTS.length];
  const hasCaption = showCaption && !!caption;

  return (
    <Animated.View entering={BounceIn.delay(delay).duration(700)} style={{ width }}>
      <View style={{ transform: [{ rotate: \`${rotation}deg\` }] }}>
        <Pressable onPress={onPress} disabled={!onPress}>
          <View style={[styles.frame, { width }]}>
            <View style={[styles.photo, { width: inner, height: inner }]}>
              {source ? (
                <Image source={source} style={styles.image} resizeMode="cover" />
              ) : (
                <LinearGradient colors={g} style={styles.placeholder}>
                  <Svg width={inner * 0.42} height={inner * 0.42} viewBox="0 0 24 24">
                    <Path d={HEART} fill="rgba(255,255,255,0.9)" />
                  </Svg>
                </LinearGradient>
              )}
            </View>
            {hasCaption ? (
              <Text style={styles.caption} numberOfLines={2}>
                {caption}
              </Text>
            ) : (
              <View style={{ height: 10 }} />
            )}
          </View>
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  frame: {
    backgroundColor: colors.white,
    padding: 8,
    borderRadius: 6,
    ...shadows.card,
  },
  photo: {
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: '#F5E6DA',
  },
  image: { width: '100%', height: '100%' },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  caption: {
    fontFamily: fonts.body,
    fontSize: 21,
    color: colors.text,
    textAlign: 'center',
    paddingTop: 6,
    paddingBottom: 4,
  },
});
