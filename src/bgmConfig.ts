// Quiet background music that loops from the first screen until the video starts.
// The file goes into assets/background-music/ and must be named background.mp3
// (or .m4a / .wav / .ogg / .aac).

export const bgmConfig = {
  enabled: true,

  // volume from 0 (silent) to 1 (full). Low = 0.1 to 0.25
  volume: 0.30,

  // fade times in milliseconds
  fadeInMs: 2500,
  fadeOutMs: 900,

  // On these screens the background music fades out and stays off.
  // 'Video' = the video has its own sound. Remove 'Closing' from this list
  // if you want the quiet music to come back on the last screen.
  silentScreens: ['Video', 'Closing'] as string[],
};

export default bgmConfig;
