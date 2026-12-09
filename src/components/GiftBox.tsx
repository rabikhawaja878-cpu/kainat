import React, { useEffect } from 'react';
import { View } from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { giftImage } from '../generated/media';

type Props = {
  size: number;
  delayMs?: number;
};

function GiftSvg({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Ellipse cx={60} cy={110} rx={36} ry={5} fill="rgba(139,30,45,0.15)" />
      {/* box */}
      <Rect x={20} y={54} width={80} height={52} rx={6} fill="#FF6F91" />
      {/* lid */}
      <Rect x={14} y={42} width={92} height={20} rx={6} fill="#E5486B" />
      {/* ribbon */}
      <Rect x={54} y={42} width={12} height={64} fill="#FFD166" />
      {/* bow */}
      <Path
        d="M60 42 C40 14 18 30 36 42 C44 46 54 44 60 42 Z"
        fill="#FFD166"
        stroke="#F2A900"
        strokeWidth={2}
      />
      <Path
        d="M60 42 C80 14 102 30 84 42 C76 46 66 44 60 42 Z"
        fill="#FFD166"
        stroke="#F2A900"
        strokeWidth={2}
      />
      <Circle cx={60} cy={42} r={7} fill="#FFC233" stroke="#F2A900" strokeWidth={2} />
      {/* shine */}
      <Path d="M28 66 L28 94" stroke="rgba(255,255,255,0.45)" strokeWidth={4} strokeLinecap="round" />
    </Svg>
  );
}

// Pops in with a spring, then bobs gently. Uses your uploaded gift (GIF plays) or a drawn gift box.
export default function GiftBox({ size, delayMs = 0 }: Props) {
  const pop = useSharedValue(0);
  const bob = useSharedValue(0);

  useEffect(() => {
    pop.value = withDelay(delayMs, withSpring(1, { damping: 7, stiffness: 120 }));
    bob.value = withDelay(
      delayMs + 600,
      withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.sin) }), -1, true)
    );
    return () => {
      cancelAnimation(pop);
      cancelAnimation(bob);
    };
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, pop.value * 3),
    transform: [
      { scale: 0.2 + 0.8 * pop.value },
      { translateY: -6 * bob.value },
      { rotate: `${(bob.value - 0.5) * 8}deg` },
    ],
  }));

  return (
    <Animated.View pointerEvents="none" style={[{ width: size, height: size }, style]}>
      {giftImage ? (
        <View style={{ width: size, height: size }}>
          <ExpoImage
            source={giftImage as unknown as number}
            style={{ width: size, height: size }}
            contentFit="contain"
            transition={0}
          />
        </View>
      ) : (
        <GiftSvg size={size} />
      )}
    </Animated.View>
  );
}
