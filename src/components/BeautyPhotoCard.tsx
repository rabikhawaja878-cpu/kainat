import React, { useEffect } from 'react';
import { Image, ImageSourcePropType, Pressable, StyleSheet, View } from 'react-native';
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
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { shadows } from '../theme';

type Variant = 'left' | 'right';
type CardState = 'idle' | 'selected' | 'dimmed';

type Props = {
  variant: Variant;
  source: ImageSourcePropType | null;
  width: number;
  state: CardState;
  shakeTrigger: number;
  onPress: () => void;
};

const LOOKS = {
  left: { bg1: '#FFE3EC', bg2: '#FFC2D4', hair: '#4B2E2B', dress: '#F0668A', happy: false, buns: false },
  right: { bg1: '#E4F2FF', bg2: '#CDEBDD', hair: '#C9822B', dress: '#3FA7A0', happy: true, buns: true },
};
const SKIN = '#FFD9BF';

function CartoonGirl({ variant }: { variant: Variant }) {
  const L = LOOKS[variant];
  const gid = 'bg-' + variant;
  return (
    <Svg width="100%" height="100%" viewBox="0 0 120 160" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={L.bg1} />
          <Stop offset="1" stopColor={L.bg2} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={120} height={160} fill={'url(#' + gid + ')'} />

      {L.buns ? (
        <>
          <Circle cx={34} cy={36} r={12} fill={L.hair} />
          <Circle cx={86} cy={36} r={12} fill={L.hair} />
          <Path d="M30 70 C28 30 92 30 90 70 L92 92 C80 98 40 98 28 92 Z" fill={L.hair} />
        </>
      ) : (
        <Path d="M26 66 C24 22 96 22 94 66 L98 124 C98 136 22 136 22 124 Z" fill={L.hair} />
      )}

      <Path d="M16 160 L24 122 C34 110 86 110 96 122 L104 160 Z" fill={L.dress} />
      <Rect x={52} y={92} width={16} height={24} rx={7} fill={SKIN} />
      <Path d="M46 114 Q60 130 74 114 Z" fill={SKIN} />
      <Ellipse cx={60} cy={68} rx={27} ry={30} fill={SKIN} />

      {L.buns ? (
        <Path d="M32 66 C32 38 88 38 88 66 C76 58 66 48 60 44 C54 48 44 58 32 66 Z" fill={L.hair} />
      ) : (
        <Path d="M32 68 C30 36 90 32 88 68 C80 54 66 46 58 40 C50 52 40 60 32 68 Z" fill={L.hair} />
      )}

      {L.happy ? (
        <>
          <Path d="M43 73 Q49 65 55 73" stroke="#3B2A2A" strokeWidth={2.6} fill="none" strokeLinecap="round" />
          <Path d="M65 73 Q71 65 77 73" stroke="#3B2A2A" strokeWidth={2.6} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <Circle cx={49} cy={72} r={4.4} fill="#3B2A2A" />
          <Circle cx={71} cy={72} r={4.4} fill="#3B2A2A" />
          <Circle cx={50.5} cy={70.4} r={1.5} fill="#FFFFFF" />
          <Circle cx={72.5} cy={70.4} r={1.5} fill="#FFFFFF" />
        </>
      )}

      <Circle cx={41} cy={83} r={5.5} fill="#FF8FA3" opacity={0.5} />
      <Circle cx={79} cy={83} r={5.5} fill="#FF8FA3" opacity={0.5} />

      {L.happy ? (
        <Path d="M51 83 Q60 96 69 83 Z" fill="#C25B5B" />
      ) : (
        <Path d="M52 85 Q60 93 68 85" stroke="#B5524F" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      )}
    </Svg>
  );
}

export default function BeautyPhotoCard({ variant, source, width, state, shakeTrigger, onPress }: Props) {
  const shakeX = useSharedValue(0);
  const shakeRot = useSharedValue(0);
  const imgScale = useSharedValue(1);
  const baseScale = useSharedValue(1);
  const baseOpacity = useSharedValue(1);
  const glow = useSharedValue(0);

  // strong shake: translateX +-12px and rotation +-5deg, ~650ms (2 rounds)
  useEffect(() => {
    if (shakeTrigger <= 0) return;
    cancelAnimation(shakeX);
    cancelAnimation(shakeRot);
    cancelAnimation(imgScale);
    shakeX.value = 0;
    shakeRot.value = 0;
    imgScale.value = 1;
    shakeX.value = withRepeat(
      withSequence(
        withTiming(-12, { duration: 55 }),
        withTiming(12, { duration: 110 }),
        withTiming(-12, { duration: 110 }),
        withTiming(0, { duration: 50 })
      ),
      2,
      false
    );
    shakeRot.value = withRepeat(
      withSequence(
        withTiming(-5, { duration: 55 }),
        withTiming(5, { duration: 110 }),
        withTiming(-5, { duration: 110 }),
        withTiming(0, { duration: 50 })
      ),
      2,
      false
    );
    imgScale.value = withRepeat(
      withSequence(withTiming(1.06, { duration: 160 }), withTiming(1, { duration: 165 })),
      2,
      false
    );
  }, [shakeTrigger]);

  useEffect(() => {
    if (state === 'selected') {
      baseOpacity.value = withTiming(1, { duration: 200 });
      baseScale.value = withDelay(650, withSpring(1.05, { damping: 9 }));
      glow.value = withDelay(650, withTiming(1, { duration: 350 }));
    } else if (state === 'dimmed') {
      baseOpacity.value = withTiming(0.55, { duration: 300 });
      baseScale.value = withTiming(0.95, { duration: 300 });
      glow.value = withTiming(0, { duration: 200 });
    } else {
      baseOpacity.value = 1;
      baseScale.value = 1;
      glow.value = 0;
    }
  }, [state]);

  const cardStyle = useAnimatedStyle(() => ({
    opacity: baseOpacity.value,
    transform: [{ translateX: shakeX.value }, { rotate: \`${shakeRot.value}deg\` }, { scale: baseScale.value }],
  }));
  const imageStyle = useAnimatedStyle(() => ({ transform: [{ scale: imgScale.value }] }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value }));

  return (
    <Pressable onPress={onPress}>
      <Animated.View style={[styles.card, { width, height: (width * 4) / 3 }, cardStyle]}>
        <Animated.View pointerEvents="none" style={[styles.glow, glowStyle]} />
        <View style={styles.inner}>
          <Animated.View style={[StyleSheet.absoluteFill, imageStyle]}>
            {source ? (
              <Image source={source} style={styles.image} resizeMode="cover" />
            ) : (
              <CartoonGirl variant={variant} />
            )}
          </Animated.View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 8,
    ...shadows.card,
  },
  inner: {
    flex: 1,
    borderRadius: 15,
    overflow: 'hidden',
    backgroundColor: '#F5E6DA',
  },
  image: { width: '100%', height: '100%' },
  glow: {
    position: 'absolute',
    top: -5,
    left: -5,
    right: -5,
    bottom: -5,
    borderRadius: 27,
    borderWidth: 3,
    borderColor: '#FF6F91',
    shadowColor: '#FF6F91',
    shadowOpacity: 0.95,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
    elevation: 12,
  },
});
