import React, { useEffect, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import GradientBackground from '../components/GradientBackground';
import HeartBurst from '../components/HeartBurst';
import PrimaryButton from '../components/PrimaryButton';
import { config } from '../config';
import { colors, fonts } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Closing'>;

const HEART = 'M12 21.35 L10.55 20.03 C5.4 15.36 2 12.28 2 8.5 C2 5.42 4.42 3 7.5 3 C9.24 3 10.91 3.81 12 5.09 C13.09 3.81 14.76 3 16.5 3 C19.58 3 22 5.42 22 8.5 C22 12.28 18.6 15.36 13.45 20.04 L12 21.35 Z';

export default function ClosingScreen({ navigation }: Props) {
  const { width } = useWindowDimensions();
  const pulse = useSharedValue(1);
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.12, { duration: 700, easing: Easing.inOut(Easing.quad) }),
        withTiming(1, { duration: 700, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      false
    );
    const t = setTimeout(() => setBurst(1), 700);
    return () => clearTimeout(t);
  }, []);

  const heartStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));
  const heartSize = Math.min(150, width * 0.4);
  const titleSize = Math.min(52, width * 0.12);

  const replay = () => {
    navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Welcome' }] }));
  };

  return (
    <GradientBackground>
      <View style={styles.center}>
        <View style={styles.heartBox}>
          <Animated.View entering={FadeIn.duration(900)}>
            <Animated.View style={heartStyle}>
              <Svg width={heartSize} height={heartSize} viewBox="0 0 24 24">
                <Path d={HEART} fill={colors.rose} />
              </Svg>
            </Animated.View>
          </Animated.View>
          <HeartBurst trigger={burst} count={14} />
        </View>

        <Animated.Text
          entering={FadeIn.delay(500).duration(900)}
          style={[styles.line1, { fontSize: titleSize, lineHeight: titleSize * 1.3 }]}
        >
          {config.closing.line1}
        </Animated.Text>
        <Animated.Text entering={FadeIn.delay(1100).duration(900)} style={styles.line2}>
          {config.closing.line2}
        </Animated.Text>

        <Animated.View entering={FadeIn.delay(1700).duration(900)} style={styles.btn}>
          <PrimaryButton label={config.closing.replayButton} onPress={replay} variant="ghost" />
        </Animated.View>
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  heartBox: { alignItems: 'center', justifyContent: 'center' },
  line1: { fontFamily: fonts.title, color: colors.text, textAlign: 'center', marginTop: 24 },
  line2: { fontFamily: fonts.body, fontSize: 30, color: colors.textSoft, textAlign: 'center', marginTop: 10 },
  btn: { marginTop: 40 },
});
