import React, { useEffect, useState } from 'react';
import { Image, ImageSourcePropType, StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeIn, cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import type { songConfig } from '../songConfig';

type Settings = typeof songConfig.background;
type Props = { images: ImageSourcePropType[]; settings: Settings };
const GLOW_COLORS = ['#3b0764', '#000000', '#000000', '#500724'] as unknown as [string, string, ...string[]];
const GLOW_LOCATIONS = [0, 0.4, 0.6, 1] as unknown as [number, number, ...number[]];
type SlideProps = { source: ImageSourcePropType; active: boolean; many: boolean; settings: Settings };

function Slide({ source, active, many, settings }: SlideProps) {
  const opacity = useSharedValue(active ? 1 : 0);
  const zoom = useSharedValue(1);
  useEffect(() => {
    if (active) {
      opacity.value = withTiming(1, { duration: settings.crossfadeMs });
      if (settings.kenBurns) {
        zoom.value = 1;
        zoom.value = withTiming(1.12, { duration: many ? settings.slideMs + settings.crossfadeMs : 30000, easing: Easing.linear });
      }
    } else {
      opacity.value = withTiming(0, { duration: settings.crossfadeMs });
      if (settings.kenBurns) zoom.value = withDelay(settings.crossfadeMs + 60, withTiming(1, { duration: 1 }));
    }
  }, [active]);
  useEffect(() => () => { cancelAnimation(opacity); cancelAnimation(zoom); }, []);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ scale: zoom.value }] }));
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}><Image source={source} style={StyleSheet.absoluteFill} resizeMode="cover" /></Animated.View>;
}

export default function SongBackground({ images, settings }: Props) {
  const [active, setActive] = useState(0);
  const many = images.length > 1;
  const hasImage = images.length > 0;
  useEffect(() => {
    if (!many) return;
    const id = setInterval(() => setActive((i) => (i + 1) % images.length), settings.slideMs);
    return () => clearInterval(id);
  }, [many, images.length, settings.slideMs]);
  return (
    <Animated.View entering={FadeIn.duration(1200)} pointerEvents="none" style={styles.fill}>
      {images.map((src, i) => <Slide key={i} source={src} active={i === active} many={many} settings={settings} />)}
      {hasImage && <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,' + settings.overlayOpacity + ')' }]} />}
      <LinearGradient colors={GLOW_COLORS} locations={GLOW_LOCATIONS} start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }} style={[StyleSheet.absoluteFill, { opacity: hasImage ? settings.glowOpacityWithImage : 1 }]} />
    </Animated.View>
  );
}
const styles = StyleSheet.create({ fill: { ...StyleSheet.absoluteFillObject, backgroundColor: '#000000' } });
