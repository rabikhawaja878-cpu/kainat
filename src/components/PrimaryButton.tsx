import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { colors, fonts, radius, shadows } from '../theme';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'solid' | 'ghost';
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
};

export default function PrimaryButton({ label, onPress, variant = 'solid', style, disabled }: Props) {
  const scale = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const ghost = variant === 'ghost';

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => {
        scale.value = withTiming(0.95, { duration: 90 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 12 });
      }}
    >
      <Animated.View style={[styles.btn, ghost ? styles.ghost : styles.solid, anim, style]}>
        <Text style={[styles.label, ghost && styles.ghostLabel]}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    minHeight: 56,
    paddingHorizontal: 36,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.soft,
  },
  solid: { backgroundColor: colors.rose },
  ghost: {
    backgroundColor: 'rgba(255,255,255,0.75)',
    borderWidth: 2,
    borderColor: colors.roseLight,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 26,
    color: '#FFFFFF',
    includeFontPadding: false,
  },
  ghostLabel: { color: colors.text },
});
