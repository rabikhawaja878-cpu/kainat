import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = { muted: boolean; onToggle: () => void };

export default function MuteButton({ muted, onToggle }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); onToggle(); }} hitSlop={10} accessibilityRole="button" accessibilityLabel={muted ? 'Unmute song' : 'Mute song'} style={[styles.btn, { top: insets.top + 12, right: 16 }]}>
      <Svg width={22} height={22} viewBox="0 0 24 24">
        <Path d="M4 9 H8 L13 5 V19 L8 15 H4 Z" fill="#FFFFFF" />
        {muted ? <Path d="M16.5 9.5 L21.5 14.5 M21.5 9.5 L16.5 14.5" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" fill="none" /> : <>
          <Path d="M16 9.5 C17.4 10.9 17.4 13.1 16 14.5" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" fill="none" />
          <Path d="M18.6 7 C21.6 9.9 21.6 14.1 18.6 17" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" fill="none" />
        </>}
      </Svg>
    </Pressable>
  );
}
const styles = StyleSheet.create({ btn: { position: 'absolute', width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center', zIndex: 20 } });
