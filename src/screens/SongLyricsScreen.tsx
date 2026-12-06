import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeIn } from 'react-native-reanimated';
import { StatusBar, setStatusBarStyle } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import SongBackground from '../components/SongBackground';
import GlowParticles from '../components/GlowParticles';
import GlowText from '../components/GlowText';
import MuteButton from '../components/MuteButton';
import { hasSong, isSongMuted, playSong, setSongMuted, stopSong } from '../lib/music';
import { songBackgrounds } from '../generated/media';
import { songConfig } from '../songConfig';
import type { SongLine } from '../songConfig';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'SongLyrics'>;
type Item = { text: string; start: number; end: number };
type Mode = 'wait' | 'song' | 'real';
const NO_PROGRESS_FALLBACK_MS = 2500;
const TICK_MS = 100;

function buildSchedule(lines: SongLine[]): { items: Item[]; endAll: number } {
  const { fadeInMs, holdMs, fadeOutMs, introDelayMs } = songConfig;
  const cycle = fadeInMs + holdMs + fadeOutMs;
  const starts = lines.map((l, i) => (typeof l.startMs === 'number' ? l.startMs : introDelayMs + i * cycle));
  const items = lines.map((l, i) => {
    const start = starts[i];
    let end: number;
    if (typeof l.endMs === 'number') end = l.endMs;
    else {
      end = start + cycle;
      const next = starts[i + 1];
      if (typeof next === 'number' && next > start) end = Math.min(end, next);
    }
    return { text: l.text, start, end };
  });
  const endAll = items.reduce((max, it) => Math.max(max, it.end), 0);
  return { items, endAll };
}

function useTimeline(): number {
  const [nowMs, setNowMs] = useState(0);
  useEffect(() => {
    const mountAt = Date.now();
    let alive = true;
    let mode = (hasSong() ? 'wait' : 'real') as Mode;
    let songDone = false;
    let lastPos = 0;
    let realBase = 0;
    let realStart = mountAt;
    const switchToReal = (base: number) => { mode = 'real'; realBase = base; realStart = Date.now(); };
    if (hasSong()) {
      playSong((positionMs) => {
        if (!alive || songDone) return;
        mode = 'song'; lastPos = positionMs;
      }, () => {
        if (!alive) return;
        songDone = true;
        if (mode === 'song') switchToReal(lastPos);
        else if (mode === 'wait') switchToReal(Date.now() - mountAt);
      }).then((started) => {
        if (alive && !started && mode === 'wait') switchToReal(Date.now() - mountAt);
      }).catch(() => {
        if (alive && mode === 'wait') switchToReal(Date.now() - mountAt);
      });
    }
    const id = setInterval(() => {
      if (!alive) return;
      if (mode === 'wait' && Date.now() - mountAt >= NO_PROGRESS_FALLBACK_MS) switchToReal(Date.now() - mountAt);
      let v = 0;
      if (mode === 'song') v = lastPos;
      else if (mode === 'real') v = realBase + (Date.now() - realStart);
      setNowMs(Math.round(v));
    }, TICK_MS);
    return () => { alive = false; clearInterval(id); };
  }, []);
  return nowMs;
}

export default function SongLyricsScreen({ navigation }: Props) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const proceeding = useRef(false);
  const [muted, setMuted] = useState(isSongMuted());
  const schedule = useMemo(() => buildSchedule(songConfig.lines), []);
  const nowMs = useTimeline();
  const finishAt = schedule.endAll + songConfig.afterLastLineMs;
  const showMute = hasSong() && songConfig.showMuteButton;
  const fontSize = Math.round(Math.min(34, Math.max(26, width * 0.09)));
  const finish = useCallback(() => {
    if (proceeding.current) return;
    proceeding.current = true;
    if (!songConfig.continueOnClosing) stopSong(songConfig.songFadeMs);
    navigation.replace('Closing');
  }, [navigation]);
  useEffect(() => { if (nowMs >= finishAt) finish(); }, [nowMs, finishAt, finish]);
  useEffect(() => () => {
    setStatusBarStyle('dark');
    if (!proceeding.current) stopSong(400);
  }, []);
  const toggleMute = () => { const next = !muted; setSongMuted(next); setMuted(next); };
  return (
    <Animated.View entering={FadeIn.duration(700)} style={styles.root}>
      <StatusBar style="light" />
      <SongBackground images={songBackgrounds} settings={songConfig.background} />
      <GlowParticles count={songConfig.particlesCount} />
      {schedule.items.map((item, i) => {
        const visible = nowMs >= item.start && nowMs < item.end - songConfig.fadeOutMs;
        return <View key={i} pointerEvents="none" style={[styles.slot, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
          <View style={{ maxWidth: width * 0.75 }}>
            <GlowText text={item.text} visible={visible} fadeInMs={songConfig.fadeInMs} fadeOutMs={songConfig.fadeOutMs} fontSize={fontSize} />
          </View>
        </View>;
      })}
      {showMute && <MuteButton muted={muted} onToggle={toggleMute} />}
    </Animated.View>
  );
}
const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: '#000000' }, slot: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' } });
