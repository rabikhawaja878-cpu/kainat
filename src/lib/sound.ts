import { Audio } from 'expo-av';
import { noSound } from '../generated/media';

// The "No" sound, used by the screens with a "No" button (Are you angry with me? / Do you love me?).
// Several screens may use it one after another, so it counts its users:
// the sound is unloaded only when the last user is gone.
// Everything is wrapped in try/catch: no sound = silence, never a crash.
let sound: Audio.Sound | null = null;
let loading: Promise<void> | null = null;
let users = 0;

export function initNoSound(): Promise<void> {
  users += 1;
  if (sound) return Promise.resolve();
  if (loading) return loading;

  loading = (async () => {
    try {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
      });
      if (noSound == null) return;
      const { sound: created } = await Audio.Sound.createAsync(noSound as number, { shouldPlay: false });
      if (users <= 0) {
        // every screen left while the sound was loading
        await created.unloadAsync().catch(() => {});
        return;
      }
      sound = created;
    } catch (e) {
      sound = null;
    } finally {
      loading = null;
    }
  })();
  return loading;
}

export async function playNoSound(): Promise<void> {
  try {
    if (!sound) return;
    await sound.setPositionAsync(0);
    await sound.playAsync();
  } catch (e) {
    // ignore
  }
}

export async function unloadNoSound(): Promise<void> {
  users = Math.max(0, users - 1);
  if (users > 0) return;
  try {
    const s = sound;
    sound = null;
    if (s) await s.unloadAsync();
  } catch (e) {
    // ignore
  }
}
