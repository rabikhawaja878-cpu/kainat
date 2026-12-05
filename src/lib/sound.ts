import { Audio } from 'expo-av';
import { noSound } from '../generated/media';

// Used ONLY by DoYouLoveMeScreen. Everything is wrapped in try/catch: no sound = silence, never a crash.
let sound: Audio.Sound | null = null;
let token = 0;

export async function initNoSound(): Promise<void> {
  const myToken = ++token;
  try {
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
    });
    if (noSound == null || sound) return;
    const { sound: created } = await Audio.Sound.createAsync(noSound as number, { shouldPlay: false });
    if (myToken !== token) {
      // unload was called while we were loading
      await created.unloadAsync().catch(() => {});
      return;
    }
    sound = created;
  } catch (e) {
    sound = null;
  }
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
  token++;
  try {
    if (sound) {
      await sound.unloadAsync();
    }
  } catch (e) {
    // ignore
  }
  sound = null;
}
