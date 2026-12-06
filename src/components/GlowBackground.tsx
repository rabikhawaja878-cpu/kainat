import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
const COLORS = ['#3b0764', '#000000', '#000000', '#500724'] as unknown as [string, string, ...string[]];
const LOCATIONS = [0, 0.4, 0.6, 1] as unknown as [number, number, ...number[]];
export default function GlowBackground() {
  return <View pointerEvents="none" style={styles.fill}><LinearGradient colors={COLORS} locations={LOCATIONS} start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} /></View>;
}
const styles = StyleSheet.create({ fill: { ...StyleSheet.absoluteFillObject, backgroundColor: '#000000' } });
