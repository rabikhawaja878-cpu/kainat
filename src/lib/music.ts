import { AppState, AppStateStatus } from 'react-native';
import { Audio, AVPlaybackStatus } from 'expo-av';
import { songMusic } from '../generated/media';
import { songConfig } from '../songConfig';

type Sub = { remove: () => void };

let sound: Audio.Sound | null = null;
let token = 0;
let muted = false;
let currentVolume = 0;
let fadeTimer: ReturnType<typeof setInterval> | null = null;
let fadeResolve: (() => void) | null = null;
let wantPlaying = false;
let pausedByApp = false;
let appStateSub: Sub | null = null;
let stopPromise: Promise<void> | null = null;

export function hasSong(): boolean { return songMusic != null; }
export function isSongMuted(): boolean { return muted; }

function setVolume(v: number): void {
  currentVolume = Math.max(0, Math.min(1, v));
  const s = sound;
  if (!s) return;
  try { s.setVolumeAsync(muted ? 0 : currentVolume).catch(() => {}); } catch (e) {}
}

export function setSongMuted(value: boolean): void {
  muted = value;
  setVolume(currentVolume);
}

function clearFade(): void {
  if (fadeTimer) { clearInterval(fadeTimer); fadeTimer = null; }
  const r = fadeResolve;
  fadeResolve = null;
  if (r) r();
}

function fadeTo(target: number, ms: number): Promise<void> {
  clearFade();
  return new Promise<void>((resolve) => {
    if (!sound || ms <= 0) { setVolume(target); resolve(); return; }
    const from = currentVolume;
    const started = Date.now();
    fadeResolve = resolve;
    fadeTimer = setInterval(() => {
      const t = Math.min(1, (Date.now() - started) / ms);
      setVolume(from + (target - from) * t);
      if (t >= 1) clearFade();
    }, 50);
  });
}

function onAppState(next: AppStateStatus): void {
  const s = sound;
  if (!s || !wantPlaying) return;
  if (next === 'background') {
    if (!pausedByApp) { pausedByApp = true; s.pauseAsync().catch(() => {}); }
  } else if (next === 'active') {
    if (pausedByApp) { pausedByApp = false; s.playAsync().catch(() => {}); }
  }
}

function addAppStateListener(): void {
  if (appStateSub) return;
  try { appStateSub = AppState.addEventListener('change', onAppState) as Sub; } catch (e) { appStateSub = null; }
}

function removeAppStateListener(): void {
  try { if (appStateSub) appStateSub.remove(); } catch (e) {}
  appStateSub = null;
}

async function hardUnload(): Promise<void> {
  clearFade();
  removeAppStateListener();
  const s = sound;
  sound = null;
  wantPlaying = false;
  pausedByApp = false;
  if (!s) return;
  try { s.setOnPlaybackStatusUpdate(null); } catch (e) {}
  try { await s.stopAsync(); } catch (e) {}
  try { await s.unloadAsync(); } catch (e) {}
}

export async function playSong(
  onProgress?: (positionMs: number) => void,
  onFinish?: () => void
): Promise<boolean> {
  const source = songMusic;
  if (source == null) return false;
  const myToken = ++token;
  stopPromise = null;
  try {
    await hardUnload();
    if (myToken !== token) return false;
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
    });
    const { sound: created } = await Audio.Sound.createAsync(source as number, {
      shouldPlay: false, isLooping: false, volume: 0, positionMillis: 0,
    });
    if (myToken !== token) {
      try { await created.unloadAsync(); } catch (e) {}
      return false;
    }
    sound = created;
    currentVolume = 0;
    let finishedFired = false;
    await created.setProgressUpdateIntervalAsync(100);
    created.setOnPlaybackStatusUpdate((status: AVPlaybackStatus) => {
      if (myToken !== token || !status.isLoaded) return;
      try {
        if (status.didJustFinish) {
          if (!finishedFired) {
            finishedFired = true;
            wantPlaying = false;
            if (onFinish) onFinish();
          }
          return;
        }
        if (status.isPlaying && onProgress) onProgress(status.positionMillis);
      } catch (e) {}
    });
    await created.setPositionAsync(0);
    await created.playAsync();
    if (myToken !== token) return false;
    wantPlaying = true;
    pausedByApp = false;
    addAppStateListener();
    fadeTo(songConfig.songVolume, songConfig.songFadeMs);
    return true;
  } catch (e) { return false; }
}

async function doStop(fadeMs: number): Promise<void> {
  token++;
  wantPlaying = false;
  pausedByApp = false;
  removeAppStateListener();
  const s = sound;
  if (!s) { clearFade(); return; }
  try { s.setOnPlaybackStatusUpdate(null); } catch (e) {}
  if (fadeMs > 0) await fadeTo(0, fadeMs);
  else clearFade();
  try { await s.stopAsync(); } catch (e) {}
  try { await s.unloadAsync(); } catch (e) {}
  if (sound === s) { sound = null; currentVolume = 0; }
}

export function stopSong(fadeMs: number = 0): Promise<void> {
  if (stopPromise) return stopPromise;
  const p: Promise<void> = doStop(fadeMs).catch(() => {}).then(() => {
    if (stopPromise === p) stopPromise = null;
  });
  stopPromise = p;
  return p;
}
