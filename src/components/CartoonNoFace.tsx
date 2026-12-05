import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { fonts } from '../theme';

export const CARTOON_W = 150;
export const CARTOON_H = 140;

type Props = {
  x: number; // top-left of the 150x140 box inside the parent
  y: number;
  trigger: number; // increase to (re)start the animation
  text: string;
};

export default function CartoonNoFace({ x, y, trigger, text }: Props) {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.3);
  const rot = useSharedValue(0);
  const shiftX = useSharedValue(0);

  useEffect(() => {
    if (trigger <= 0) return;
    cancelAnimation(opacity);
    cancelAnimation(scale);
    cancelAnimation(rot);
    cancelAnimation(shiftX);
    rot.value = 0;
    shiftX.value = 0;
    scale.value = 0.3;
    opacity.value = 0;

    opacity.value = withSequence(withTiming(1, { duration: 90 }), withDelay(1150, withTiming(0, { duration: 260 })));
    scale.value = withSpring(1, { damping: 8, stiffness: 170 });
    // "no no no": 4 shakes, ~900ms total
    rot.value = withDelay(
      180,
      withRepeat(
        withSequence(withTiming(-18, { duration: 56 }), withTiming(18, { duration: 113 }), withTiming(0, { duration: 56 })),
        4,
        false
      )
    );
    shiftX.value = withDelay(
      180,
      withRepeat(
        withSequence(withTiming(-6, { duration: 56 }), withTiming(6, { duration: 113 }), withTiming(0, { duration: 56 })),
        4,
        false
      )
    );
  }, [trigger]);

  const boxStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));
  const headStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shiftX.value }, { rotate: \`${rot.value}deg\` }],
  }));

  return (
    <Animated.View pointerEvents="none" style={[styles.box, { left: x, top: y }, boxStyle]}>
      <Animated.View style={[styles.head, headStyle]}>
        <Svg width={110} height={110} viewBox="0 0 100 100">
          <Circle cx={50} cy={50} r={44} fill="#FFD54F" stroke="#F2A900" strokeWidth={3} />
          <Circle cx={22} cy={62} r={8} fill="#FF8FA3" opacity={0.75} />
          <Circle cx={78} cy={62} r={8} fill="#FF8FA3" opacity={0.75} />
          <Path d="M22 30 L44 39" stroke="#5A2A1F" strokeWidth={4.5} strokeLinecap="round" />
          <Path d="M78 30 L56 39" stroke="#5A2A1F" strokeWidth={4.5} strokeLinecap="round" />
          <Ellipse cx={36} cy={50} rx={9} ry={11} fill="#FFFFFF" stroke="#5A2A1F" strokeWidth={2} />
          <Ellipse cx={64} cy={50} rx={9} ry={11} fill="#FFFFFF" stroke="#5A2A1F" strokeWidth={2} />
          <Circle cx={38} cy={52} r={5} fill="#3B1F18" />
          <Circle cx={62} cy={52} r={5} fill="#3B1F18" />
          <Circle cx={39.6} cy={50} r={1.6} fill="#FFFFFF" />
          <Circle cx={63.6} cy={50} r={1.6} fill="#FFFFFF" />
          <Path d="M38 76 Q50 65 62 76" stroke="#8B1E2D" strokeWidth={3.5} fill="none" strokeLinecap="round" />
          <Path d="M13 20 C13 20 7 30 13 34 C19 30 13 20 13 20 Z" fill="#7CC8FF" stroke="#4AA3E8" strokeWidth={1.5} />
        </Svg>
      </Animated.View>

      <View style={styles.bubble}>
        <Text style={styles.bubbleText}>{text}</Text>
        <View style={styles.tail} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: { position: 'absolute', width: CARTOON_W, height: CARTOON_H },
  head: { position: 'absolute', left: 0, top: 30, width: 110, height: 110 },
  bubble: {
    position: 'absolute',
    right: 0,
    top: 0,
    paddingHorizontal: 14,
    paddingTop: 2,
    paddingBottom: 4,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5486B',
  },
  bubbleText: {
    fontFamily: fonts.bodyBold,
    fontSize: 30,
    color: '#D62839',
    includeFontPadding: false,
  },
  tail: {
    position: 'absolute',
    left: 12,
    bottom: -8,
    width: 12,
    height: 12,
    backgroundColor: '#FFFFFF',
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderColor: '#E5486B',
    transform: [{ rotate: '45deg' }],
  },
});
