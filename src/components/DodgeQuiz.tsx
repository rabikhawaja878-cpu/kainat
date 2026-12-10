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
import { initNoSound, playNoSound, unloadNoSound } from '../lib/sound';
import { colors, fonts, shadows } from '../theme';

// A question with "Yes" and "No" side by side in ONE line (Yes left, No right).
// One of them (the "dodger") can never be clicked: the moment a finger touches it,
// it jumps to a new place. The other button is a normal button: pressing it continues.
//   dodger = 'no'  -> "Do you love me?"       (No runs away, Yes continues)
//   dodger = 'yes' -> "Are you angry with me?" (Yes runs away, No continues)

type Rect = { x: number; y: number; w: number; h: number };

const BTN_H = 60;
const MARGIN = 24;
const GAP = 16;
const SPRING = { damping: 12, stiffness: 140 };

function overlaps(a: Rect, b: Rect) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

type Props = {
  title: string;
  yesLabel: string;
  noLabel: string;
  dodger: 'yes' | 'no'; // which button runs away
  captions: string[]; // teasing lines, one per dodge
  afterMs: number; // wait after the normal button is pressed before onContinue is called
  onContinue: () => void;
  overlay?: React.ReactNode; // shown on top of everything after the normal button is pressed
};

export default function DodgeQuiz({
  title,
  yesLabel,
  noLabel,
  dodger,
  captions,
  afterMs,
  onContinue,
  overlay,
}: Props) {
  const { width: winW } = useWindowDimensions();

  const [area, setArea] = useState({ w: 0, h: 0 });
  const [block, setBlock] = useState<Rect | null>(null);
  const [homeReady, setHomeReady] = useState(false);
  const [dodges, setDodges] = useState(0);
  const [burst, setBurst] = useState(0);
  const [done, setDone] = useState(false);

  const dodgeX = useSharedValue(0);
  const dodgeY = useSharedValue(0);
  const shakeX = useSharedValue(0);
  const staticScale = useSharedValue(1);
  const staticScaleRef = useRef(1);
  const moved = useRef(false); // true after the first dodge
  const pressed = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onContinueRef = useRef(onContinue);
  onContinueRef.current = onContinue;

  // ---- layout numbers (relative to the play area, which already respects the safe area) ----
  const dodgerIsYes = dodger === 'yes';
  const measured = area.w > 0 && area.h > 0 && block !== null;
  const btnW = area.w ? Math.min(130, (area.w - 2 * MARGIN - GAP) / 2) : 130;
  const leftX = (area.w - (2 * btnW + GAP)) / 2;
  const rightX = leftX + btnW + GAP;
  const homeX = dodgerIsYes ? leftX : rightX; // where the dodger starts (in line with the other button)
  const staticX = dodgerIsYes ? rightX : leftX;
  const rowTop = Math.max((block ? block.y + block.h : 0) + 48, area.h * 0.5 - BTN_H / 2);
  const staticCx = staticX + btnW / 2;
  const staticCy = rowTop + BTN_H / 2;
  const maxScale = Math.max(1, Math.min(1.5, (2 * (Math.min(staticCx, area.w - staticCx) - 12)) / btnW));

  useEffect(() => {
    initNoSound();
    return () => {
      unloadNoSound();
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  // Until the first touch, the dodger always sits exactly in line with the other button.
  useEffect(() => {
    if (!measured || moved.current) return;
    dodgeX.value = homeX;
    dodgeY.value = rowTop;
    if (!homeReady) setHomeReady(true);
  }, [measured, homeX, rowTop]);

  const pickPosition = (prev: { x: number; y: number }, nextScale: number) => {
    const minX = MARGIN;
    const maxX = Math.max(minX, area.w - MARGIN - btnW);
    const minY = MARGIN;
    const maxY = Math.max(minY, area.h - MARGIN - BTN_H);
    const pad = 14;
    const staticRect: Rect = {
      x: staticCx - (btnW * nextScale) / 2 - pad,
      y: staticCy - (BTN_H * nextScale) / 2 - pad,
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
      if (overlaps(r, staticRect)) cost += 1e6;
      if (blockRect && overlaps(r, blockRect)) cost += 1e6;
      if (dist < minDist) cost += (minDist - dist) * 100;
      if (cost < bestCost) {
        bestCost = cost;
        best = { x, y };
      }
    }
    return best;
  };

  // The dodger is never pressed: it reacts the moment a finger touches it (before it lifts)
  const handleDodgeTouch = () => {
    if (pressed.current) return; // the other button was already pressed
    moved.current = true;

    const cur = { x: dodgeX.value, y: dodgeY.value };
    const nextScale = Math.min(maxScale, staticScaleRef.current * 1.08);
    const next = pickPosition(cur, nextScale);

    staticScaleRef.current = nextScale;
    staticScale.value = withSpring(nextScale, { damping: 10, stiffness: 160 });

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    playNoSound();
    setDodges((d) => d + 1);

    cancelAnimation(dodgeX);
    cancelAnimation(dodgeY);
    cancelAnimation(shakeX);
    shakeX.value = 0;
    shakeX.value = withRepeat(
      withSequence(withTiming(8, { duration: 18 }), withTiming(-8, { duration: 37 }), withTiming(0, { duration: 18 })),
      3,
      false
    );
    dodgeX.value = withDelay(220, withSpring(next.x, SPRING));
    dodgeY.value = withDelay(220, withSpring(next.y, SPRING));
  };

  // The normal button: a real click, then onContinue
  const onStaticPress = () => {
    if (pressed.current) return;
    pressed.current = true;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setBurst((n) => n + 1);
    setDone(true);
    timer.current = setTimeout(() => onContinueRef.current(), afterMs);
  };

  const staticStyle = useAnimatedStyle(() => ({ transform: [{ scale: staticScale.value }] }));
  const dodgeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: dodgeX.value + shakeX.value }, { translateY: dodgeY.value }],
  }));

  const caption = dodges > 0 && captions.length ? captions[(dodges - 1) % captions.length] : '';
  const titleSize = Math.min(54, winW * 0.125);

  const staticLabel = dodgerIsYes ? noLabel : yesLabel;
  const dodgerLabel = dodgerIsYes ? yesLabel : noLabel;

  const staticBtn = (
    <Animated.View style={[{ width: btnW, height: BTN_H }, staticStyle]}>
      <Pressable onPress={onStaticPress} style={[styles.btn, dodgerIsYes ? styles.no : styles.yes]}>
        <Text style={dodgerIsYes ? styles.noText : styles.yesText}>{staticLabel}</Text>
      </Pressable>
    </Animated.View>
  );
  const slot = <View style={{ width: btnW, height: BTN_H }} />;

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

          {measured && (
            <>
              {/* Yes (left) and No (right) in one line */}
              <View style={[styles.row, { top: rowTop }]}>
                {dodgerIsYes ? slot : staticBtn}
                {dodgerIsYes ? staticBtn : slot}
              </View>

              {homeReady && (
                <Animated.View
                  onTouchStart={handleDodgeTouch}
                  style={[styles.abs, { left: 0, top: 0, width: btnW, height: BTN_H }, dodgeStyle]}
                >
                  <View style={[styles.btn, dodgerIsYes ? styles.yes : styles.no]}>
                    <Text style={dodgerIsYes ? styles.yesText : styles.noText}>{dodgerLabel}</Text>
                  </View>
                </Animated.View>
              )}
            </>
          )}

          <HeartBurst trigger={burst} count={14} x={staticCx} y={staticCy} />
        </View>
      </GradientBackground>

      {done && overlay ? overlay : null}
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
  row: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: BTN_H,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: GAP,
  },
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
