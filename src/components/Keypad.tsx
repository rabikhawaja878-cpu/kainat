import React from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { colors, fonts, shadows } from '../theme';

type Props = {
  onDigit: (digit: string) => void;
  onClear: () => void;
  onDelete: () => void;
  disabled?: boolean;
};

const ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['C', '0', '⌫'],
];

function Key({ label, size, onPress, disabled }: { label: string; size: number; onPress: () => void; disabled?: boolean }) {
  const s = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  const special = label === 'C' || label === '⌫';
  return (
    <Pressable
      disabled={disabled}
      onPressIn={() => {
        s.value = withTiming(0.9, { duration: 70 });
      }}
      onPressOut={() => {
        s.value = withSpring(1, { damping: 12 });
      }}
      onPress={onPress}
    >
      <Animated.View
        style={[styles.key, { width: size, height: size, borderRadius: size / 2 }, special && styles.special, anim]}
      >
        <Text style={[styles.label, { fontSize: size * 0.46 }, special && { color: colors.textSoft }]}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

export default function Keypad({ onDigit, onClear, onDelete, disabled }: Props) {
  const { width, height } = useWindowDimensions();
  const size = Math.max(52, Math.min(78, Math.floor((height - 440) / 4) - 10, Math.floor((width - 80) / 3) - 10));

  const press = (label: string) => {
    Haptics.selectionAsync().catch(() => {});
    if (label === 'C') onClear();
    else if (label === '⌫') onDelete();
    else onDigit(label);
  };

  return (
    <View style={styles.grid}>
      {ROWS.map((row, r) => (
        <View key={r} style={styles.row}>
          {row.map((label) => (
            <Key key={label} label={label} size={size} disabled={disabled} onPress={() => press(label)} />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { alignItems: 'center', gap: 10 },
  row: { flexDirection: 'row', gap: 16 },
  key: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderWidth: 1.5,
    borderColor: colors.glassBorder,
    ...shadows.soft,
  },
  special: { backgroundColor: 'rgba(255,230,236,0.9)' },
  label: {
    fontFamily: fonts.bodyBold,
    color: colors.text,
    includeFontPadding: false,
  },
});
