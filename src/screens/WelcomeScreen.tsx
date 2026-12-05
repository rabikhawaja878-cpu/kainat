import React, { useEffect } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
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
import GradientBackground from '../components/GradientBackground';
import PrimaryButton from '../components/PrimaryButton';
import RoseSvg from '../components/RoseSvg';
import { config } from '../config';
import { colors, fonts } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

export default function WelcomeScreen({ navigation }: Props) {
  const { width } = useWindowDimensions();
  const float = useSharedValue(0);

  useEffect(() => {
    float.value = withRepeat(
      withSequence(
        withTiming(-10, { duration: 1400, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      false
    );
  }, []);

  const floatStyle = useAnimatedStyle(() => ({ transform: [{ translateY: float.value }] }));
  const titleSize = Math.min(58, width * 0.135);

  return (
    <GradientBackground>
      <View style={styles.center}>
        <Animated.View entering={FadeIn.duration(900)}>
          <Animated.View style={floatStyle}>
            <RoseSvg size={Math.min(150, width * 0.38)} color="#FF8FA3" />
          </Animated.View>
        </Animated.View>

        <Animated.Text
          entering={FadeIn.delay(300).duration(900)}
          style={[styles.title, { fontSize: titleSize, lineHeight: titleSize * 1.3 }]}
        >
          {config.welcome.title}
        </Animated.Text>

        <Animated.Text entering={FadeIn.delay(800).duration(900)} style={styles.subtitle}>
          {config.welcome.subtitle}
        </Animated.Text>

        <Animated.View entering={FadeIn.delay(1300).duration(900)} style={styles.btnWrap}>
          <PrimaryButton label={config.welcome.button} onPress={() => navigation.replace('Beauty')} />
        </Animated.View>
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  title: {
    fontFamily: fonts.title,
    color: colors.text,
    textAlign: 'center',
    marginTop: 20,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 26,
    color: colors.textSoft,
    textAlign: 'center',
    marginTop: 12,
  },
  btnWrap: { marginTop: 40 },
});
