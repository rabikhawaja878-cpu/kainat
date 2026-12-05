import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import GradientBackground from '../components/GradientBackground';
import { config } from '../config';
import { colors, fonts } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Unlocked'>;

export default function UnlockedScreen({ navigation }: Props) {
  useEffect(() => {
    const t = setTimeout(() => navigation.replace('Gallery'), config.unlocked.durationMs);
    return () => clearTimeout(t);
  }, [navigation]);

  return (
    <GradientBackground>
      <View style={styles.center}>
        <Animated.View entering={ZoomIn.duration(600)} style={styles.glow}>
          <Animated.Text entering={FadeIn.duration(700)} style={styles.text}>
            {config.unlocked.text}
          </Animated.Text>
        </Animated.View>
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  glow: {
    paddingHorizontal: 36,
    paddingVertical: 18,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.55)',
    shadowColor: colors.success,
    shadowOpacity: 0.45,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  text: { fontFamily: fonts.title, fontSize: 52, color: colors.success, textAlign: 'center' },
});
