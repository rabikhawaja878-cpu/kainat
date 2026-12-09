import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  FadeIn,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import GradientBackground from './GradientBackground';
import HeartBurst from './HeartBurst';
import CartoonNoFace, { CARTOON_H, CARTOON_W } from './CartoonNoFace';
import { initNoSound, playNoSound, unloadNoSound } from '../lib/sound';
import { colors, fonts, shadows } from '../theme';

// A question with "Yes" and "No".
// First they sit side by side. "No" can never be clicked: the moment a finger touches it,
// it jumps to a new place. Only "Yes" works. Used by "Are you angry with me?" and "Do you love me?".

type Rect = { x: number; y: number; w: number; h: number };

const BTN_H = 60;
const MARGIN = 24;
const SPRING = { damping: 12, stiffness: 140 };

function overlaps(a: Rect, b: Rect) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

type Props = {
  title: string;
  yesLabel: string;
  noLabel: string;
  cartoonText: string;
  captions: string[];
  afterYesMs: number; // wait after Yes before onYes is called
  onYes: () => void;
  yesOverlay?: React.ReactNode; // shown on top of everything after Yes (for example the thank-you GIF)
};

export default function DodgeQuiz({
  title,
  yesLabel,
  noLabel,
  cartoonText,
  captions,
  afterYesMs,
  onYes,
  yesOverlay,
}: Props) {
  const { width: winW } = useWindowDimensions();

  const [area, setArea] = useState({ w: 0, h: 0 });
  const [block, setBlock] = useState<Rect | null>(null);
  const [ready, setReady] = useState(false);
  const [dodges, setDodges] = useState(0);
  const [cartoon, setCartoon] = useState({ x: 0, y: 0, n: 0 });
  const [burst, setBurst] = useState(0);
  const [yesDone, setYesDone] = useState(false);

  const noX = useSharedValue(0);
  const noY = useSharedValue(0);
  const shakeX = useSharedValue(0);
  const yesScale = useSharedValue(1);
  const yesScaleRef = useRef(1);
  const inited = useRef(false);
  const yesPressed = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onYesRef = useRef(onYes);
  onYesRef.current = onYes;

  // layout numbers (all relative to the play area, which already respects the safe area)
  const btnW = area.w ? Math.min(130, (area.w - 2 * MARGIN - 16) / 2) : 130;
  const yesX = area.w / 2 - 8 - btnW;
  const rowY = Math.max((block ? block.y + block.h : 0) + 70, area.h * 0.5 - BTN_H / 2);
  const yesCx = yesX + btnW / 2;
  const yesCy = rowY + BTN_H / 2;
  const maxScale = Math.max(1, Math.min(1.5, (2 * (yesCx - 12)) / btnW));

  useEffect(() => {
    initNoSound();
    return () => {
      unloadNoSound();
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (inited.current || area.w === 0 || !block) return;
    inited.current = true;
    noX.value = area.w / 2 + 8;
    noY.value = rowY;
    setReady(true);
  }, [area, block]);

  const pickPosition = (prev: { x: number; y: number }, nextScale: number) => {
    const minX = MARGIN;
    const maxX = Math.max(minX, area.w - MARGIN - btnW);
    const minY = MARGIN;
    const maxY = Math.max(minY, area.h - MARGIN - BTN_H);
    const pad = 14;
    const yesRect: Rect = {
      x: yesCx - (btnW * nextScale) / 2 - pad,
      y: yesCy - (BTN_H * nextScale) / 2 - pad,
      w: btnW * nextScale + pad * 2,
      h: BTN_H * nextScale + pad * 2,
    };
    const blockRect: Rect | null = block
      ? { x: block.x - 12, y: block.y - 12, w: block.w + 24, h: block.h + 24 }
      : null;
    const minDist = 0.4 * area.w;

    let best = prev;
    let bestCost = Infinity;
    for (let i = 0; i < 30; i++) {
      const x = minX + Math.random() * (maxX - minX);
      const y = minY + Math.random() * (maxY - minY);
      const r: Rect = { x, y, w: btnW, h: BTN_H };
      const dist = Math.hypot(x - prev.x, y - prev.y);
      let cost = -dist * 0.1 + Math.random() * 8;
      if (overlaps(r, yesRect)) cost += 1e6;
      if (blockRect && overlaps(r, blockRect)) cost += 1e6;
      if (dist < minDist) cost += (minDist - dist) * 100;
      if (cost < bestCost) {
        bestCost = cost;
        best = { x, y };
      }
    }
    return best;
  };

  // "No" is never pressed: it reacts the moment a finger touches it (before it lifts)
  const handleNoTouch = () => {
    const cur = { x: noX.value, y: noY.value };
    const nextScale = Math.min(maxScale, yesScaleRef.current * 1.08);
    const next = pickPosition(cur, nextScale);

    yesScaleRef.current = nextScale;
    yesScale.value = withSpring(nextScale, { damping: 10, stiffness: 160 });

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    playNoSound();

    const cx = Math.min(Math.max(cur.x + btnW / 2 - CARTOON_W / 2, 8), Math.max(8, area.w - CARTOON_W - 8));
    const cy = Math.min(Math.max(cur.y + BTN_H / 2 - CARTOON_H / 2, 8), Math.max(8, area.h - CARTOON_H - 8));
    setCartoon((c) => ({ x: cx, y: cy, n: c.n + 1 }));
    setDodges((d) => d + 1);

    cancelAnimation(noX);
    cancelAnimation(noY);
    cancelAnimation(shakeX);
    shakeX.value = 0;
    shakeX.value = withRepeat(
      withSequence(withTiming(8, { duration: 18 }), withTiming(-8, { duration: 37 }), withTiming(0, { duration: 18 })),
      3,
      false
    );
    noX.value = withDelay(220, withSpring(next.x, SPRING));
    noY.value = withDelay(220, withSpring(next.y, SPRING));
  };

  const onYesPress = () => {
    if (yesPressed.current) return;
    yesPressed.current = true;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setBurst((n) => n + 1);
    setYesDone(true);
    timer.current = setTimeout(() => onYesRef.current(), afterYesMs);
  };

  const yesStyle = useAnimatedStyle(() => ({ transform: [{ scale: yesScale.value }] }));
  const noStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: noX.value + shakeX.value }, { translateY: noY.value }],
  }));

  const caption = dodges > 0 && captions.length ? captions[(dodges - 1) % captions.length] : '';
  const titleSize = Math.min(54, winW * 0.125);

  return (
    <View style={styles.root}>
      <GradientBackground>
        <View
          style={styles.area}
          onLayout={(e) => setArea({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
        >
          <View
            style={styles.block}
            onLayout={(e) => {
              const l = e.nativeEvent.layout;
              setBlock({ x: l.x, y: l.y, w: l.width, h: l.height });
            }}
          >
            <Text style={[styles.title, { fontSize: titleSize, lineHeight: titleSize * 1.3 }]}>{title}</Text>
            <View style={styles.captionBox}>
              <Animated.Text key={dodges} entering={FadeIn.duration(250)} style={styles.caption}>
                {caption}
              </Animated.Text>
            </View>
          </View>

          {ready && (
            <>
              <Animated.View
                style={[styles.abs, { left: yesX, top: rowY, width: btnW, height: BTN_H }, yesStyle]}
              >
                <Pressable onPress={onYesPress} style={[styles.btn, styles.yes]}>
                  <Text style={styles.yesText}>{yesLabel}</Text>
                </Pressable>
              </Animated.View>

              <Animated.View
                onTouchStart={handleNoTouch}
                style={[styles.abs, { left: 0, top: 0, width: btnW, height: BTN_H }, noStyle]}
              >
                <View style={[styles.btn, styles.no]}>
                  <Text style={styles.noText}>{noLabel}</Text>
                </View>
              </Animated.View>
            </>
          )}

          <HeartBurst trigger={burst} count={14} x={yesCx} y={yesCy} />
          <CartoonNoFace x={cartoon.x} y={cartoon.y} trigger={cartoon.n} text={cartoonText} />
        </View>
      </GradientBackground>

      {yesDone && yesOverlay ? yesOverlay : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  area: { flex: 1 },
  block: { width: '100%', alignItems: 'center', paddingTop: 32, paddingHorizontal: 24 },
  title: { fontFamily: fonts.title, color: colors.text, textAlign: 'center' },
  captionBox: { minHeight: 72, marginTop: 8, alignItems: 'center', justifyContent: 'center' },
  caption: { fontFamily: fonts.body, fontSize: 26, color: colors.textSoft, textAlign: 'center' },
  abs: { position: 'absolute' },
  btn: {
    flex: 1,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.soft,
  },
  yes: { backgroundColor: colors.rose },
  no: { backgroundColor: 'rgba(255,255,255,0.9)', borderWidth: 2, borderColor: colors.roseLight },
  yesText: { fontFamily: fonts.bodyBold, fontSize: 30, color: '#FFFFFF', includeFontPadding: false },
  noText: { fontFamily: fonts.bodyBold, fontSize: 30, color: colors.text, includeFontPadding: false },
});
